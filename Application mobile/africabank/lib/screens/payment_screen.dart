import 'package:africabank/models/compte.dart';
import 'package:africabank/models/enums.dart';
import 'package:africabank/models/payment_context.dart';
import 'package:africabank/widgets/header.dart';
import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:go_router/go_router.dart';

class PaymentScreen extends StatefulWidget {
  const PaymentScreen({super.key});

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  User? _currentUser;

  @override
  void initState() {
    super.initState();
    _currentUser = FirebaseAuth.instance.currentUser;
  }

  @override
  Widget build(BuildContext context) {
    final screenHeight = MediaQuery.of(context).size.height;
    final screenWidth = MediaQuery.of(context).size.width;

    if (_currentUser == null) {
      return const Scaffold(
        body: Center(child: Text("Aucun utilisateur connecté")),
      );
    }

    return Scaffold(
      key: _scaffoldKey,
      appBar: CustomAppBar(
        title: "PAIEMENT",
        showMenu: true,
        showBack: true,
        onMenu: () => _scaffoldKey.currentState!.openDrawer(),
        onSettings: () {},
      ),
      drawer: buildAppDrawer(context),
      body: StreamBuilder<DocumentSnapshot>(
        stream: FirebaseFirestore.instance
            .collection('comptes')
            .doc(_currentUser!.uid)
            .snapshots(),
        builder: (context, accountSnapshot) {
          if (!accountSnapshot.hasData) {
            return const Center(child: CircularProgressIndicator());
          }

          final accountData = accountSnapshot.data!.data() as Map<String, dynamic>?;
          if (accountData == null) return const Center(child: Text("Compte introuvable"));

          final compte = Compte.fromMap(accountData, _currentUser!.uid);

          return SingleChildScrollView(
            child: Column(
              children: [
                Container(
                  color: const Color(0xFF154478),
                  height: screenHeight * 0.20,
                  padding: EdgeInsets.only(left: screenWidth * 0.05),
                  child: Row(
                    children: [
                      Container(
                        width: screenHeight * 0.15,
                        height: screenHeight * 0.15,
                        decoration: const BoxDecoration(
                          shape: BoxShape.circle,
                          color: Color(0xFFFCFDFD),
                        ),
                        child: Icon(Icons.person, size: screenHeight * 0.14, color: Color(0xFF154478)),
                      ),
                      const SizedBox(width: 15),
                      Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('SOLDE', style: TextStyle(color: Color(0xFF2EC3EF), fontSize: 14)),
                          Text(
                            '${compte.solde.toStringAsFixed(2)} ${compte.devise}',
                            style: const TextStyle(
                              color: Color(0xFFFCFDFD),
                              fontSize: 28,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                buildPaymentGrid(screenWidth, screenHeight, compte),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget buildPaymentGrid(double screenWidth, double screenHeight, Compte compte) {
    final paymentItems = [
      {'icon': Icons.water_drop, 'label': 'Eau', 'color': Color(0xFF18B3E6), 'type': TypeFacture.EAU, 'fournisseur': 'SONES'},
      {'icon': Icons.lightbulb, 'label': 'Électricité', 'color': Color(0xFFFBAD08), 'type': TypeFacture.ELECTRICITE, 'fournisseur': 'SENELEC'},
      {'icon': Icons.local_fire_department_sharp, 'label': 'Gaz', 'color': Color(0xFFFA523E), 'type': TypeFacture.GAZ, 'fournisseur': 'GasCo'},
      {'icon': Icons.shopping_bag, 'label': 'Achats', 'color': Color(0xFFEA617B), 'type': TypeFacture.AUTRE, 'fournisseur': 'ShoppingStore'},
      {'icon': Icons.phone_android, 'label': 'Téléphone', 'color': Color(0xFF5F5BFA), 'type': TypeFacture.TELEPHONE, 'fournisseur': 'TelCo'},
      {'icon': Icons.credit_card, 'label': 'Carte de Crédit', 'color': Color(0xFF0F7C76), 'type': TypeFacture.AUTRE, 'fournisseur': 'BankXYZ'},
      {'icon': Icons.security, 'label': 'Assurance', 'color': Color(0xFF174175), 'type': TypeFacture.ASSURANCE, 'fournisseur': 'AssuranceCo'},
      {'icon': Icons.home, 'label': 'Hypothèque', 'color': Color(0xFF5F5BFA), 'type': TypeFacture.AUTRE, 'fournisseur': 'BankXYZ'},
      {'icon': Icons.receipt_long_outlined, 'label': 'Autres factures', 'color': Color(0xFF4E5A6F), 'type': TypeFacture.AUTRE, 'fournisseur': 'OtherService'},
    ];

    List<Widget> rows = [];
    for (var i = 0; i < paymentItems.length; i += 3) {
      final items = paymentItems.sublist(i, (i + 3).clamp(0, paymentItems.length));
      rows.add(
        Padding(
          padding: EdgeInsets.symmetric(vertical: screenHeight * 0.02),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: items.map((item) {
              return buildPaymentItem(
                icon: item['icon'] as IconData,
                label: item['label'] as String,
                backgroundColor: item['color'] as Color,
                size: screenWidth * 0.2,
                compte: compte,
                typeFacture: item['type'] as TypeFacture,
                fournisseur: item['fournisseur'] as String,
              );
            }).toList(),
          ),
        ),
      );
    }
    return Column(children: rows);
  }

  Widget buildPaymentItem({
    required IconData icon,
    required String label,
    required Color backgroundColor,
    required double size,
    required Compte compte,
    required TypeFacture typeFacture,
    required String fournisseur,
  }) {
    return GestureDetector(
      onTap: () {
        final paymentContext = PaymentContext(
          label: label,
          typeFacture: typeFacture,
          fournisseur: fournisseur,
        );
        context.push('/payment_form', extra: paymentContext.toMap());
      },
      child: Column(
        children: [
          Container(
            width: size,
            height: size,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: backgroundColor,
            ),
            child: Icon(icon, size: size * 0.6, color: Colors.white),
          ),
          SizedBox(height: size * 0.05),
          Text(label, style: const TextStyle(color: Colors.black87, fontSize: 14)),
        ],
      ),
    );
  }
}
