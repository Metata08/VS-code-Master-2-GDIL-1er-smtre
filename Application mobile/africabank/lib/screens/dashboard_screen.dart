import 'package:africabank/models/compte.dart';
import 'package:africabank/models/utilisateur.dart';
import 'package:africabank/widgets/balance_card.dart';
import 'package:africabank/widgets/header.dart';
import 'package:africabank/widgets/transaction_item.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:africabank/widgets/skeleton.dart';

class TransactionPage extends StatefulWidget {
  const TransactionPage({super.key});

  @override
  State<TransactionPage> createState() => _TransactionPageState();
}

class _TransactionPageState extends State<TransactionPage> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  User? _currentUser;
  Map<String, String> _userNames = {};

  @override
  void initState() {
    super.initState();
    _currentUser = FirebaseAuth.instance.currentUser;
    _fetchUserNames();
  }

  Future<void> _fetchUserNames() async {
    final snapshot = await FirebaseFirestore.instance.collection('utilisateurs').get();
    final Map<String, String> names = {};
    for (var doc in snapshot.docs) {
      final data = doc.data();
      final phone = data['numeroTelephone'] as String?;
      final prenom = data['prenom'] ?? '';
      final nom = data['nom'] ?? '';
      if (phone != null) {
        names[phone] = "$prenom $nom".trim();
      }
    }
    if (mounted) {
      setState(() {
        _userNames = names;
      });
    }
  }

  void _showTransactionDetailSheet(Map<String, dynamic> tx) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        return Container(
          height: MediaQuery.of(context).size.height * 0.75,
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.only(
              topLeft: Radius.circular(30),
              topRight: Radius.circular(30),
            ),
          ),
          child: Column(
            children: [
              const SizedBox(height: 12),
              Container(
                width: 40,
                height: 5,
                decoration: BoxDecoration(
                  color: Colors.grey[300],
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              const SizedBox(height: 30),
              CircleAvatar(
                radius: 35,
                backgroundColor: _colorForType(tx['type']).withOpacity(0.1),
                child: Icon(_iconForType(tx['type']), size: 35, color: _colorForType(tx['type'])),
              ),
              const SizedBox(height: 15),
              Text(
                tx['displayTitle'],
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 5),
              Text(
                tx['subtitle'],
                style: const TextStyle(fontSize: 16, color: Colors.grey),
              ),
              const SizedBox(height: 30),
              Text(
                tx['amount'],
                style: TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.bold,
                  color: tx['positive'] ? Colors.green : Colors.red,
                ),
              ),
              const Divider(height: 60, indent: 30, endIndent: 30),
              _detailRow("Date & Heure", tx['dateFull']),
              _detailRow("Type", tx['type']),
              _detailRow("Statut", "Terminé"),
              _detailRow("Référence", tx['reference']),
              const Spacer(),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 20),
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF154478),
                    minimumSize: const Size(double.infinity, 56),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  ),
                  onPressed: () => Navigator.pop(context),
                  child: const Text("FERMER", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 10),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: Colors.grey, fontSize: 16)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),
        ],
      ),
    );
  }

  IconData _iconForType(String type) {
    switch (type) {
      case 'Transfert': return Icons.swap_horiz;
      case 'Facture': return Icons.receipt_long;
      case 'Retrait': return Icons.money_off;
      case 'Achat': return Icons.shopping_cart;
      case 'Salaire': return Icons.account_balance_wallet;
      default: return Icons.attach_money;
    }
  }

  Color _colorForType(String type) {
    switch (type) {
      case 'Transfert': return Colors.blueAccent;
      case 'Facture': return Colors.orange;
      case 'Retrait': return Colors.redAccent;
      case 'Achat': return Colors.purpleAccent;
      case 'Salaire': return Colors.green;
      default: return const Color(0xFF154478);
    }
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = today.subtract(const Duration(days: 1));
    final dateDay = DateTime(date.year, date.month, date.day);

    if (dateDay == today) {
      return "Aujourd'hui ${_formatTime(date)}";
    } else if (dateDay == yesterday) {
      return "Hier ${_formatTime(date)}";
    } else {
      return "${_formatDay(date)} ${_formatTime(date)}";
    }
  }

  String _formatTime(DateTime date) {
    return "${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}";
  }

  String _formatDay(DateTime date) {
    final months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    return "${date.day} ${months[date.month - 1]} ${date.year}";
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
        title: "",
        showMenu: true,
        showBack: false,
        onMenu: () {
          _scaffoldKey.currentState?.openDrawer();
        },
      ),
      drawer: buildAppDrawer(context),
      body: StreamBuilder<DocumentSnapshot>(
        stream: FirebaseFirestore.instance
            .collection('utilisateurs')
            .doc(_currentUser!.uid)
            .snapshots(),
        builder: (context, userSnapshot) {
          if (!userSnapshot.hasData) {
             return Column(
               children: [
                 Container(
                    width: double.infinity,
                    color: const Color(0xFF154478),
                    padding: const EdgeInsets.only(top: 20, bottom: 30),
                    child: Column(
                      children: const [
                        Skeleton(height: 100, width: 100, borderRadius: 50),
                        SizedBox(height: 10),
                        Skeleton(height: 20, width: 150),
                        SizedBox(height: 5),
                        Skeleton(height: 14, width: 200),
                      ]
                    )
                 )
               ]
             );
          }

          final userData = userSnapshot.data!.data() as Map<String, dynamic>?;
          if (userData == null) return const Center(child: Text("Données utilisateur introuvables"));

          final utilisateur = Utilisateur.fromMap(userData, _currentUser!.uid);

          return StreamBuilder<DocumentSnapshot>(
            stream: FirebaseFirestore.instance
                .collection('comptes')
                .doc(_currentUser!.uid)
                .snapshots(),
            builder: (context, accountSnapshot) {
              final accountData = accountSnapshot.data?.data() as Map<String, dynamic>?;
              final compte = accountData != null
                  ? Compte.fromMap(accountData, _currentUser!.uid)
                  : null;

              return Column(
                children: [
                  Container(
                    width: double.infinity,
                    color: const Color(0xFF154478),
                    padding: const EdgeInsets.only(top: 20, bottom: 30),
                    child: Column(
                      children: [
                        const CircleAvatar(
                          radius: 50,
                          backgroundColor: Colors.white,
                          child: Icon(
                            Icons.person,
                            size: 55,
                            color: Color(0xFF154478),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Text(
                          "${utilisateur.prenom} ${utilisateur.nom}",
                          style: const TextStyle(
                            fontSize: 22,
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          utilisateur.email,
                          style: const TextStyle(fontSize: 16, color: Colors.white70),
                        ),
                        const SizedBox(height: 10),
                        BalanceCard(
                          balance: compte?.solde ?? 0.0,
                          currency: compte?.devise ?? 'FCFA',
                        ),
                      ],
                    ),
                  ),

                  Expanded(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 20,
                        vertical: 20,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            "DERNIÈRES TRANSACTIONS",
                            style: TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 20),
                          
                          StreamBuilder<List<Map<String, dynamic>>>(
                            stream: (() async* {
                              if (utilisateur.numeroTelephone.isEmpty) return;

                              final sourceQuery = await FirebaseFirestore.instance
                                  .collection('transactions')
                                  .where('compteSource', isEqualTo: utilisateur.numeroTelephone)
                                  .get();

                              final destQuery = await FirebaseFirestore.instance
                                  .collection('transactions')
                                  .where('compteDestination', isEqualTo: utilisateur.numeroTelephone)
                                  .get();

                              final allTx = [
                                ...sourceQuery.docs.map((doc) => doc.data()),
                                ...destQuery.docs.map((doc) => doc.data()),
                              ];

                              allTx.sort((a, b) {
                                final dateA = DateTime.tryParse(a['dateCreation'] ?? '') ?? DateTime.now();
                                final dateB = DateTime.tryParse(b['dateCreation'] ?? '') ?? DateTime.now();
                                return dateB.compareTo(dateA);
                              });

                              yield allTx.take(3).toList();
                            })(),
                            builder: (context, snapshot) {
                              if (snapshot.connectionState == ConnectionState.waiting) {
                                return const CircularProgressIndicator();
                              }
                              if (!snapshot.hasData || snapshot.data!.isEmpty) {
                                return const Text("Aucune transaction pour le moment.");
                              }

                              final allTx = snapshot.data!;

                              return Column(
                                children: allTx.map((data) {
                                  final isDebit = data['compteSource'] == utilisateur.numeroTelephone;
                                  final type = data['type'] ?? 'Transfert';
                                  final date = DateTime.tryParse(data['dateCreation'] ?? '') ?? DateTime.now();
                                  
                                  final displayTitle = isDebit 
                                      ? (_userNames[data['compteDestination']] ?? data['compteDestination'] ?? 'Débit')
                                      : (_userNames[data['compteSource']] ?? data['compteSource'] ?? 'Crédit');

                                  final txMap = {
                                    ...data,
                                    'displayTitle': displayTitle,
                                    'positive': !isDebit,
                                    'amount': "${isDebit ? '-' : '+'}${data['montant']} FCFA",
                                    'dateFull': _formatDate(date),
                                    'type': type,
                                    'reference': data['reference'] ?? 'N/A',
                                    'subtitle': data['message'] ?? (isDebit ? 'Envoi' : 'Reçu'),
                                  };

                                  return TransactionItem(
                                    title: displayTitle,
                                    subtitle: txMap['subtitle'],
                                    amount: txMap['amount'],
                                    positive: txMap['positive'],
                                    icon: _iconForType(type),
                                    iconBackground: _colorForType(type),
                                    onTap: () => _showTransactionDetailSheet(txMap),
                                  );
                                }).toList(),
                              );
                            },
                          ),
                          const SizedBox(height: 10),
                          Align(
                            alignment: Alignment.centerRight,
                            child: TextButton(
                              onPressed: () {
                                context.push('/transaction_suivant');
                              },
                              child: const Text(
                                "PLUS >>",
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFF154478),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              );
            },
          );
        },
      ),
    );
  }
}