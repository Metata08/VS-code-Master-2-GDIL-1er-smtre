import 'package:africabank/models/paiement.dart';
import 'package:africabank/models/enums.dart';
import 'package:africabank/models/compte.dart';
import 'package:africabank/models/payment_context.dart';
import 'package:africabank/services/notification_service.dart';
import 'package:africabank/widgets/header.dart';
import 'package:africabank/widgets/confirmation_dialog.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class PaymentFormScreen extends StatefulWidget {
  const PaymentFormScreen({super.key});

  @override
  State<PaymentFormScreen> createState() => _PaymentFormScreenState();
}

class _PaymentFormScreenState extends State<PaymentFormScreen> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  final _montantController = TextEditingController();
  late PaymentContext paymentContext;
  Compte? compte;
  User? _currentUser;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _currentUser = FirebaseAuth.instance.currentUser;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final data = GoRouterState.of(context).extra as Map<String, dynamic>?;
    paymentContext = data != null
        ? PaymentContext.fromMap(data)
        : PaymentContext(label: "AUTRE", typeFacture: TypeFacture.AUTRE, fournisseur: "AUTRE");
  }

  Future<void> _payer() async {
    if (compte == null) {
      showDialog(
        context: context,
        builder: (context) => ConfirmationDialog(
          title: "Erreur",
          content: "Erreur de compte. Veuillez réessayer.",
          onConfirm: () {},
          showCancel: false,
          confirmText: "OK",
          icon: Icons.error_outline,
          confirmColor: Colors.red,
        ),
      );
      return;
    }

    final montant = double.tryParse(_montantController.text.replaceAll(',', ''));
    
    if (montant == null || montant <= 0) {
      showDialog(
        context: context,
        builder: (context) => ConfirmationDialog(
          title: "Erreur",
          content: "Veuillez entrer un montant valide.",
          onConfirm: () {},
          showCancel: false,
          confirmText: "OK",
          icon: Icons.error_outline,
          confirmColor: Colors.red,
        ),
      );
      return;
    }

    if (compte!.solde < montant) {
      showDialog(
        context: context,
        builder: (context) => ConfirmationDialog(
          title: "Solde insuffisant",
          content: "Votre solde est insuffisant pour effectuer ce paiement.",
          onConfirm: () {},
          showCancel: false,
          confirmText: "OK",
          icon: Icons.account_balance_wallet,
          confirmColor: Colors.orange,
        ),
      );
      return;
    }

    showDialog(
      context: context,
      builder: (context) => ConfirmationDialog(
        title: "Confirmer le paiement",
        content: "Voulez-vous payer $montant XOF pour ${paymentContext.label} ?",
        confirmText: "Payer",
        icon: Icons.payment_rounded,
        onConfirm: () => _executePaiement(montant),
      ),
    );
  }

  Future<void> _executePaiement(double montant) async {
    setState(() => _isLoading = true);
    
    try {
      compte!.solde -= montant;
      await FirebaseFirestore.instance
          .collection('comptes')
          .doc(compte!.id)
          .update({'solde': compte!.solde});

      final paiement = Paiement(
        id: FirebaseFirestore.instance.collection('paiements').doc().id,
        typeFacture: paymentContext.typeFacture,
        fournisseur: paymentContext.fournisseur,
        montant: montant,
        statut: StatutPaiement.PAYE,
        dateCreation: DateTime.now(),
      );
      await paiement.save();

      final transactionId = FirebaseFirestore.instance.collection('transactions').doc().id;
      await FirebaseFirestore.instance.collection('transactions').doc(transactionId).set({
        'reference': paiement.id,
        'compteSource': compte!.numeroCompte,
        'compteDestination': paiement.fournisseur,
        'montant': montant,
        'type': TypeTransaction.DEBIT.name,
        'statut': StatutTransaction.TERMINEE.name,
        'message': 'Paiement ${paymentContext.label}',
        'dateCreation': DateTime.now().toIso8601String(),
      });

      final notificationService = NotificationService();
      await notificationService.sendPaymentNotification(
        userId: _currentUser!.uid,
        montant: montant,
        provider: paymentContext.label,
        transactionId: transactionId,
      );

      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (context) => ConfirmationDialog(
          title: "Succès !",
          content: "Paiement effectué avec succès.",
          confirmText: "OK",
          showCancel: false,
          icon: Icons.check_circle,
          confirmColor: Colors.green,
          onConfirm: () {
            context.pop();
          },
        ),
      );
      
    } catch (e) {
      showDialog(
        context: context,
        builder: (context) => ConfirmationDialog(
          title: "Erreur Technique",
          content: "Une erreur est survenue: $e",
          confirmText: "Compris",
          showCancel: false,
          icon: Icons.bug_report,
          confirmColor: Colors.grey,
          onConfirm: () {},
        ),
      );
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_currentUser == null) {
      return const Scaffold(
        body: Center(child: Text("Aucun utilisateur connecté")),
      );
    }

    return Scaffold(
      key: _scaffoldKey,
      appBar: CustomAppBar(
        title: "Paiement ${paymentContext.label}",
        showMenu: true,
        showBack: true,
        onMenu: () => _scaffoldKey.currentState!.openDrawer(),
        onSettings: () {},
      ),
      drawer: buildAppDrawer(context),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : StreamBuilder<DocumentSnapshot>(
        stream: FirebaseFirestore.instance
            .collection('comptes')
            .doc(_currentUser!.uid)
            .snapshots(),
        builder: (context, snapshot) {
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator());
          }

          final accountData = snapshot.data!.data() as Map<String, dynamic>?;
          if (accountData == null) return const Center(child: Text("Compte introuvable"));

          compte = Compte.fromMap(accountData, _currentUser!.uid);

          return Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              children: [
                TextField(
                  enabled: false,
                  decoration: InputDecoration(
                    labelText: paymentContext.fournisseur,
                    hintText: paymentContext.fournisseur,
                    border: const OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 20),
                TextField(
                  controller: _montantController,
                  keyboardType: TextInputType.number,
                  decoration: InputDecoration(
                    labelText: 'Montant',
                    border: const OutlineInputBorder(),
                    suffixText: 'XOF',
                  ),
                ),
                const SizedBox(height: 10),
                Text("Solde disponible: ${compte?.solde ?? 0.0} XOF", 
                     style: const TextStyle(color: Colors.grey)),
                const SizedBox(height: 20),
                ElevatedButton(
                  onPressed: _payer,
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 32),
                    backgroundColor: const Color(0xFF154478),
                  ),
                  child: const Text("Payer", style: TextStyle(color: Colors.white, fontSize: 16)),
                ),
                const SizedBox(height: 10),
                OutlinedButton(
                  onPressed: () => context.pop(),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 32),
                    side: const BorderSide(color: Colors.red, width: 2),
                  ),
                  child: const Text("Annuler", style: TextStyle(color: Colors.red, fontSize: 16)),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}