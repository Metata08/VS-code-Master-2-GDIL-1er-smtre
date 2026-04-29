import 'package:africabank/models/compte.dart';
import 'package:africabank/models/notification.dart';
import 'package:africabank/models/utilisateur.dart';
import 'package:africabank/services/notification_service.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:africabank/widgets/confirmation_dialog.dart';

class TransactionFormScreen extends StatefulWidget {
  const TransactionFormScreen({Key? key}) : super(key: key);

  @override
  _TransactionFormScreenState createState() => _TransactionFormScreenState();
}

class _TransactionFormScreenState extends State<TransactionFormScreen> {
  final _formKey = GlobalKey<FormState>();
  String _selectedCurrency = 'F';
  
  final TextEditingController _amountController = TextEditingController();
  final TextEditingController _messageController = TextEditingController();
  final TextEditingController _destinationController = TextEditingController();

  User? _currentUser;
  Utilisateur? _utilisateur;
  Compte? _compte;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _currentUser = FirebaseAuth.instance.currentUser;
    _loadUserData();
  }

  Future<void> _loadUserData() async {
    if (_currentUser == null) return;
    
    final userDoc = await FirebaseFirestore.instance.collection('utilisateurs').doc(_currentUser!.uid).get();
    final accountDoc = await FirebaseFirestore.instance.collection('comptes').doc(_currentUser!.uid).get();

    if (userDoc.exists && accountDoc.exists) {
      if (mounted) {
        setState(() {
          _utilisateur = Utilisateur.fromMap(userDoc.data()!, _currentUser!.uid);
          _compte = Compte.fromMap(accountDoc.data()!, _currentUser!.uid);
        });
      }
    }
  }

  Future<void> _sendTransfer() async {
    if (!_formKey.currentState!.validate()) return;
    
    final amount = double.tryParse(_amountController.text.replaceAll(',', '')) ?? 0.0;
    final destinationPhone = _destinationController.text.trim();

    if (_compte == null) {
       _showErrorDialog("Erreur", "Erreur de compte. Veuillez réessayer.");
       return;
    }

    if (amount <= 0) {
       _showErrorDialog("Erreur", "Montant invalide.");
       return;
    }

    if (_compte!.solde < amount) {
       showDialog(
         context: context,
         builder: (context) => ConfirmationDialog(
           title: "Solde insuffisant",
           content: "Votre solde est insuffisant pour cette transaction.",
           onConfirm: () {},
           showCancel: false,
           confirmText: "OK",
           icon: Icons.account_balance_wallet,
           confirmColor: Colors.orange,
         ),
       );
       return;
    }

    if (destinationPhone == _utilisateur?.numeroTelephone) {
       _showErrorDialog("Erreur", "Vous ne pouvez pas effectuer un virement vers vous-même.");
      return;
    }

    showDialog(
      context: context,
      builder: (context) => ConfirmationDialog(
        title: "Confirmer le transfert",
        content: "Voulez-vous envoyer $amount $_selectedCurrency à $destinationPhone ?",
        confirmText: "Envoyer",
        icon: Icons.send_rounded,
        onConfirm: () => _executeTransfer(amount, destinationPhone),
      ),
    );
  }

  Future<void> _executeTransfer(double amount, String destinationPhone) async {
    setState(() => _isLoading = true);
    String transactionId = '';
    String recipientUid = '';
    String recipientPhone = destinationPhone;
  
    try {
      final recipientQuery = await FirebaseFirestore.instance
          .collection('utilisateurs')
          .where('numeroTelephone', isEqualTo: destinationPhone)
          .limit(1)
          .get();

      if (recipientQuery.docs.isEmpty) {
        _showErrorDialog("Introuvable", "Le destinataire n'a pas été trouvé.");
        setState(() => _isLoading = false);
        return;
      }

      final recipientUser = recipientQuery.docs.first;
      recipientUid = recipientUser.id;
      final recipientData = recipientUser.data();
      recipientPhone = recipientData['numeroTelephone'] ?? destinationPhone;

      await FirebaseFirestore.instance.runTransaction((transaction) async {
        final recipientAccountRef = FirebaseFirestore.instance.collection('comptes').doc(recipientUid);
        final senderAccountRef = FirebaseFirestore.instance.collection('comptes').doc(_currentUser!.uid);

        final senderDoc = await transaction.get(senderAccountRef);
        final currentBalance = (senderDoc.data()!['solde'] ?? 0).toDouble();
      
        if (currentBalance < amount) {
          throw Exception("Solde insuffisant");
        }

        transaction.update(senderAccountRef, {
          'solde': FieldValue.increment(-amount)
        });

        transaction.update(recipientAccountRef, {
          'solde': FieldValue.increment(amount)
        });

        final newTxRef = FirebaseFirestore.instance.collection('transactions').doc();
        transactionId = newTxRef.id;
      
        transaction.set(newTxRef, {
          'reference': "TX-${DateTime.now().millisecondsSinceEpoch}",
          'compteSource': _utilisateur!.numeroTelephone,
          'compteDestination': recipientPhone,
          'montant': amount,
          'type': 'TRANSFERT',
          'statut': 'TERMINEE',
          'message': _messageController.text.isNotEmpty 
              ? _messageController.text 
              : 'Transfert de $amount $_selectedCurrency',
          'dateCreation': DateTime.now().toIso8601String(),
          'devise': _selectedCurrency,
          'senderUid': _currentUser!.uid,
          'recipientUid': recipientUid,
        });
      });

      _sendTransferNotifications(
        amount: amount,
        currency: _selectedCurrency,
        destinationPhone: recipientPhone,
        recipientUid: recipientUid,
        transactionId: transactionId,
      ).catchError((error) {
        print('⚠️ Erreur notifications: $error');
      });

      _showSuccessDialog(
        title: "Succès !",
        message: "Virement de $amount $_selectedCurrency effectué avec succès.",
        onConfirm: () => context.go('/home'),
      );
    
    } catch (e) {
      _showErrorDialog(
        "Erreur lors du transfert",
        e.toString().contains('Solde insuffisant')
            ? "Votre solde est insuffisant pour effectuer ce transfert."
            : "Une erreur technique est survenue. Veuillez réessayer.",
      );
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _sendTransferNotifications({
    required double amount,
    required String currency,
    required String destinationPhone,
    required String recipientUid,
    required String transactionId,
  }) async {
    try {
      final notificationService = NotificationService();
      
      await notificationService.createNotification(
        title: '💸 Transfert envoyé',
        message: 'Vous avez envoyé $amount $currency à $destinationPhone',
        type: NotificationType.TRANSACTION,
        userId: _currentUser!.uid,
        relatedId: transactionId,
        data: {
          'action': 'debit',
          'amount': amount,
          'currency': currency,
          'destination': destinationPhone,
          'transactionId': transactionId,
          'timestamp': DateTime.now().toIso8601String(),
        },
      );

      await notificationService.createNotification(
        title: '💰 Transfert reçu',
        message: 'Vous avez reçu $amount $currency de ${_utilisateur?.numeroTelephone}',
        type: NotificationType.TRANSACTION,
        userId: recipientUid,
        relatedId: transactionId,
        data: {
          'action': 'credit',
          'amount': amount,
          'currency': currency,
          'sender': _utilisateur?.numeroTelephone,
          'transactionId': transactionId,
          'timestamp': DateTime.now().toIso8601String(),
        },
      );
    } catch (e) {
      print('❌ Erreur lors de la création des notifications: $e');
      rethrow;
    }
  }

  void _showErrorDialog(String title, String content) {
    if (!mounted) return;
    
    showDialog(
      context: context,
      builder: (context) => ConfirmationDialog(
        title: title,
        content: content,
        onConfirm: () {},
        showCancel: false,
        confirmText: "OK",
        icon: Icons.error_outline,
        confirmColor: Colors.red,
      ),
    );
  }

  void _showSuccessDialog({
    required String title,
    required String message,
    required VoidCallback onConfirm,
  }) {
    if (!mounted) return;
    
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => ConfirmationDialog(
        title: title,
        content: message,
        confirmText: "Super",
        showCancel: false,
        icon: Icons.check_circle,
        confirmColor: Colors.green,
        onConfirm: onConfirm,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    const Color primaryBlue = Color(0xFF154478);

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: const Color(0xFF154478),
        elevation: 0,
        leading: IconButton(
            onPressed: () => context.pop(),
            icon: const Icon(Icons.chevron_left, color: Colors.white, size: 40)),
        title: const Text(
          'TRANSACTION',
          style: TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.normal,
            letterSpacing: 1.5,
          ),
        ),
        centerTitle: true,
      ),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: const [
                  Icon(Icons.payments, size: 100, color: primaryBlue),
                  Icon(Icons.swap_horiz_rounded, size: 100, color: primaryBlue)
                ],
              ),

              /* const Text('De votre compte',
                  style: TextStyle(color: primaryBlue, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              TextFormField(
                textAlign: TextAlign.left,
                readOnly: true,
                initialValue: _utilisateur?.numeroTelephone ?? 'Chargement...',
                decoration: InputDecoration(
                  hintText: '77 123 45 67',
                  filled: true,
                  fillColor: Colors.grey[200],
                  enabledBorder: OutlineInputBorder(
                    borderSide: const BorderSide(color: primaryBlue, width: 2.0),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                ),
              ), */
              const SizedBox(height: 20),

              const Text('À (Téléphone)',
                  style: TextStyle(color: primaryBlue, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _destinationController,
                validator: (val) => val!.isEmpty ? 'Requis' : null,
                decoration: InputDecoration(
                   hintText: '77 123 45 67',
                  enabledBorder: OutlineInputBorder(
                    borderRadius: const BorderRadius.all(Radius.circular(8)),
                    borderSide: const BorderSide(color: primaryBlue, width: 2.0),
                  ),
                  border: const OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(8))),
                ),
              ),
              
              const SizedBox(height: 20),

              const Text('Montant',
                  style: TextStyle(color: primaryBlue, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Row(
                children: [
                  SizedBox(
                    width: 90,
                    child: DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.all(Radius.circular(8)),
                          borderSide: BorderSide(color: primaryBlue, width: 2.0),
                        ),
                        border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(8))),
                        contentPadding: EdgeInsets.symmetric(horizontal: 10),
                      ),
                      value: _selectedCurrency,
                      onChanged: (String? newValue) {
                        setState(() {
                          _selectedCurrency = newValue!;
                        });
                      },
                      items: <String>['F', 'EUR', 'USD']
                          .map<DropdownMenuItem<String>>((String value) {
                        return DropdownMenuItem<String>(
                          value: value,
                          child: Text(value, style: const TextStyle(fontSize: 16)),
                        );
                      }).toList(),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextFormField(
                      controller: _amountController,
                      validator: (val) {
                        if (val == null || val.isEmpty) return 'Requis';
                        if (double.tryParse(val) == null) return 'Nombre invalide';
                        return null;
                      },
                      decoration: const InputDecoration(
                        hintText: '0.00',
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.all(Radius.circular(8)),
                          borderSide: BorderSide(color: primaryBlue, width: 2.0),
                        ),
                        border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(8))),
                      ),
                      keyboardType: const TextInputType.numberWithOptions(decimal: true),
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Text("Solde disponible : ${_compte?.solde ?? 0.0} FCFA", style: const TextStyle(color: Colors.grey)),

              const SizedBox(height: 20),

              const Text('Messages',
                  style: TextStyle(color: primaryBlue, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _messageController,
                decoration: const InputDecoration(
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.all(Radius.circular(8)),
                    borderSide: BorderSide(color: primaryBlue, width: 2.0),
                  ),
                  border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(8))),
                ),
              ),
              const SizedBox(height: 40),

              Row(
                children: [
                   Expanded(
                    child: ElevatedButton(
                      onPressed: _sendTransfer,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        backgroundColor: primaryBlue,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      child: const Text('ENVOYER', style: TextStyle(color: Colors.white, fontSize: 16)),
                    ),
                  ),
                  const SizedBox(width: 20),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => context.pop(),
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        side: const BorderSide(color: Colors.red, width: 2),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      child: const Text('ANNULER', style: TextStyle(color: Colors.red, fontSize: 16)),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}