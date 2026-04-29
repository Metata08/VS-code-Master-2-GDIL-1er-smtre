import 'package:africabank/models/utilisateur.dart';
import 'package:africabank/widgets/header.dart';
import 'package:africabank/widgets/transaction_item.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';

class TransactionSuivant extends StatefulWidget {
  const TransactionSuivant({super.key});

  @override
  State<TransactionSuivant> createState() => _TransactionSuivantState();
}

class _TransactionSuivantState extends State<TransactionSuivant> {
  String searchQuery = "";
  String selectedType = "Tous";
  final User? currentUser = FirebaseAuth.instance.currentUser;
  Map<String, String> _userNames = {};

  @override
  void initState() {
    super.initState();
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
                tx['title'],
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
              _detailRow("Référence", tx['id'].toString().toUpperCase()),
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

  @override
  Widget build(BuildContext context) {
    if (currentUser == null) {
      return const Scaffold(body: Center(child: Text("Veuillez vous connecter")));
    }

    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: CustomAppBar(
        title: "Transactions",
        showMenu: false,
        showBack: true,
      ),
      body: StreamBuilder<DocumentSnapshot>(
        stream: FirebaseFirestore.instance
            .collection('utilisateurs')
            .doc(currentUser!.uid)
            .snapshots(),
        builder: (context, userSnapshot) {
          if (!userSnapshot.hasData) return const Center(child: CircularProgressIndicator());

          final userData = userSnapshot.data!.data() as Map<String, dynamic>?;
          if (userData == null) return const Center(child: Text("Utilisateur introuvable"));
          final utilisateur = Utilisateur.fromMap(userData, currentUser!.uid);

          return Column(
            children: [
               StreamBuilder<DocumentSnapshot>(
                stream: FirebaseFirestore.instance
                    .collection('comptes')
                    .doc(currentUser!.uid)
                    .snapshots(),
                builder: (context, accountSnapshot) {
                  final accountData = accountSnapshot.data?.data() as Map<String, dynamic>?;
                  final solde = (accountData?['solde'] ?? 0.00).toDouble();
                  return _buildBalanceCard(solde);
                }
              ),

              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: TextField(
                  decoration: InputDecoration(
                    hintText: "Rechercher...",
                    prefixIcon: const Icon(Icons.search),
                    filled: true,
                    fillColor: Colors.white,
                    contentPadding:
                        const EdgeInsets.symmetric(vertical: 0, horizontal: 15),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(18),
                      borderSide: const BorderSide(color: Colors.grey),
                    ),
                  ),
                  onChanged: (value) {
                    setState(() => searchQuery = value);
                  },
                ),
              ),

              const SizedBox(height: 10),
              _buildTypeFilters(),
              const SizedBox(height: 10),

              Expanded(
                child: StreamBuilder<QuerySnapshot>(
                  stream: FirebaseFirestore.instance
                      .collection('transactions')
                      .orderBy('dateCreation', descending: true)
                      .snapshots(), 
                  builder: (context, txSnapshot) {
                    if (!txSnapshot.hasData) return const Center(child: CircularProgressIndicator());

                    final allDocs = txSnapshot.data!.docs;
                    
                    final filtered = allDocs.map((doc) {
                      final data = doc.data() as Map<String, dynamic>;
                      final isSource = data['compteSource'] == utilisateur.numeroTelephone;
                      final isDest = data['compteDestination'] == utilisateur.numeroTelephone;
                      
                      if (!isSource && !isDest) return null;

                      final isDebit = isSource;
                      final dateCreation = DateTime.parse(data['dateCreation'] ?? DateTime.now().toIso8601String());
                      
                      final displayTitle = isDebit 
                          ? (_userNames[data['compteDestination']] ?? data['compteDestination'] ?? 'Débit')
                          : (_userNames[data['compteSource']] ?? data['compteSource'] ?? 'Crédit');

                      return {
                        'id': doc.id,
                        'title': displayTitle,
                        'subtitle': data['message'] ?? (isDebit ? 'Envoi' : 'Reçu'),
                        'amount': "${isDebit ? '-' : '+'}${data['montant']} ${data['devise'] ?? 'FCFA'}",
                        'positive': !isDebit,
                        'type': data['type'] ?? 'Transfert',
                        'date': dateCreation,
                        'dateFull': _formatDate(dateCreation),
                        'rawDate': data['dateCreation'],
                      };
                    }).whereType<Map<String, dynamic>>().where((tx) {
                      final query = searchQuery.toLowerCase();
                      final matchesSearch = query.isEmpty ||
                          tx['title'].toString().toLowerCase().contains(query) ||
                          tx['subtitle'].toString().toLowerCase().contains(query);

                      final matchesType = selectedType == "Tous" || tx['type'] == selectedType;

                      return matchesSearch && matchesType;
                    }).toList();

                    filtered.sort((a, b) => b['date'].compareTo(a['date']));

                    if (filtered.isEmpty) {
                      return const Center(
                        child: Padding(
                          padding: EdgeInsets.all(20.0),
                          child: Text(
                            "Aucune transaction trouvée",
                            style: TextStyle(color: Colors.grey, fontSize: 16),
                          ),
                        ),
                      );
                    }

                    return ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                      itemCount: filtered.length,
                      itemBuilder: (context, index) {
                        final tx = filtered[index];
                        final type = tx['type'] as String;
                        final date = tx['date'] as DateTime;

                        return Column(
                          children: [
                            if (index == 0 || 
                                (index > 0 && 
                                 _isDifferentDay(filtered[index - 1]['date'], date)))
                              Padding(
                                padding: const EdgeInsets.symmetric(vertical: 8.0),
                                child: Row(
                                  children: [
                                    const Expanded(
                                      child: Divider(color: Colors.grey),
                                    ),
                                    Padding(
                                      padding: const EdgeInsets.symmetric(horizontal: 8.0),
                                      child: Text(
                                        _formatDateSection(date),
                                        style: const TextStyle(
                                          color: Colors.grey,
                                          fontWeight: FontWeight.w500,
                                          fontSize: 12,
                                        ),
                                      ),
                                    ),
                                    const Expanded(
                                      child: Divider(color: Colors.grey),
                                    ),
                                  ],
                                ),
                              ),
                            
                            TransactionItem(
                              title: tx['title'],
                              subtitle: tx['subtitle'],
                              amount: tx['amount'],
                              positive: tx['positive'],
                              icon: _iconForType(type),
                              iconBackground: _colorForType(type),
                              date: _formatDate(date),
                              onTap: () => _showTransactionDetailSheet(tx),
                            ),
                          ],
                        );
                      },
                    );
                  },
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _buildBalanceCard(double solde) {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.all(20),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF154478),
        borderRadius: BorderRadius.circular(22),
        boxShadow: const [
          BoxShadow(
            color: Colors.black26,
            blurRadius: 8,
            offset: Offset(0, 4),
          )
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            "Solde total",
            style: TextStyle(color: Colors.white70, fontSize: 14),
          ),
          const SizedBox(height: 8),
          Text(
            "$solde XOF",
            style: const TextStyle(
              color: Colors.white,
              fontSize: 28,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            "Historique de vos dernières opérations",
            style: TextStyle(color: Colors.white70, fontSize: 13),
          ),
        ],
      ),
    );
  }

  Widget _buildTypeFilters() {
    final types = ["Tous", "Transfert", "Facture", "Retrait", "Achat", "Salaire"];

    return SizedBox(
      height: 40,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 20),
        itemCount: types.length,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (context, index) {
          final type = types[index];
          final selected = (type == selectedType);

          return GestureDetector(
            onTap: () => setState(() => selectedType = type),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                color: selected ? const Color(0xFF154478) : Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFF154478)),
              ),
              child: Text(
                type,
                style: TextStyle(
                  color:
                  selected ? Colors.white : const Color(0xFF154478),
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          );
        },
      ),
    );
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
    final months = [
      'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun',
      'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'
    ];
    return "${date.day} ${months[date.month - 1]} ${date.year}";
  }

  bool _isDifferentDay(DateTime date1, DateTime date2) {
    return date1.year != date2.year || 
           date1.month != date2.month || 
           date1.day != date2.day;
  }

  String _formatDateSection(DateTime date) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = today.subtract(const Duration(days: 1));
    final dateDay = DateTime(date.year, date.month, date.day);

    if (dateDay == today) {
      return "Aujourd'hui";
    } else if (dateDay == yesterday) {
      return "Hier";
    } else {
      return _formatDay(date);
    }
  }

  IconData _iconForType(String type) {
    switch (type) {
      case 'Transfert':
        return Icons.swap_horiz;
      case 'Facture':
        return Icons.receipt_long;
      case 'Retrait':
        return Icons.money_off;
      case 'Achat':
        return Icons.shopping_cart;
      case 'Salaire':
        return Icons.account_balance_wallet;
      default:
        return Icons.attach_money;
    }
  }

  Color _colorForType(String type) {
    switch (type) {
      case 'Transfert':
        return Colors.blueAccent;
      case 'Facture':
        return Colors.orange;
      case 'Retrait':
        return Colors.redAccent;
      case 'Achat':
        return Colors.purpleAccent;
      case 'Salaire':
        return Colors.green;
      default:
        return const Color(0xFF154478);
    }
  }
}