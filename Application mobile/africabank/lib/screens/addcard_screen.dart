import 'package:africabank/widgets/header.dart';
import 'package:flutter/material.dart';

class AddCardScreen extends StatelessWidget {
  AddCardScreen({super.key});

  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();

  @override
  Widget build(BuildContext context) {
    final screenHeight = MediaQuery.of(context).size.height;
    final screenWidth = MediaQuery.of(context).size.width;

    Widget buildFormField({
      required String label,
      required String placeholder,
      bool obscure = false,
      int maxLines = 1,
    }) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w500,
              color: Color(0xFF154478),
            ),
          ),
          SizedBox(height: screenHeight * 0.005),
          TextFormField(
            obscureText: obscure,
            maxLines: maxLines,
            decoration: InputDecoration(
              hintText: placeholder,
              hintStyle: const TextStyle(color: Color(0xFF6F7A88)),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(5),
              ),
              contentPadding: EdgeInsets.symmetric(
                vertical: screenHeight * 0.012,
                horizontal: screenWidth * 0.03,
              ),
            ),
          ),
        ],
      );
    }

    Widget buildDropdownField({
      required String label,
      required List<String> items,
      required String initialValue,
    }) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w500,
              color: Color(0xFF154478),
            ),
          ),
          DropdownButtonFormField<String>(
            value: initialValue,
            decoration: InputDecoration(
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(5),
              ),
              contentPadding: EdgeInsets.symmetric(
                vertical: screenHeight * 0.012,
                horizontal: screenWidth * 0.03,
              ),
            ),
            items: items
                .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                .toList(),
            onChanged: (value) {},
          ),
        ],
      );
    }

    return Scaffold(
      key: _scaffoldKey,
      appBar: CustomAppBar(
        title: "AJOUTER CARTE",
        showMenu: true,
        showBack: true,
        onMenu: () => _scaffoldKey.currentState!.openDrawer(),
        onSettings: () {},
      ),
      drawer: buildAppDrawer(context),
      backgroundColor: Colors.white,
      body: SingleChildScrollView(
        child: Padding(
          padding: EdgeInsets.only(
            left: screenWidth * 0.09,
            right: screenWidth * 0.09,
            top: screenHeight * 0.01,
            bottom: screenHeight * 0.01,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              SizedBox(
                height: screenHeight * 0.15,
                width: screenWidth * 0.55,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(screenHeight * 0.01),
                  child: Image.asset(
                    'images/carte.jpeg',
                    width: screenHeight * 0.6,
                    height: screenHeight * 0.15,
                    fit: BoxFit.fill,
                  ),
                ),
              ),
              SizedBox(height: screenHeight * 0.01),
              buildFormField(
                label: "Votre Nom",
                placeholder: "Nom sur la Carte",
              ),
              SizedBox(height: screenHeight * 0.01),
              buildFormField(
                label: "Numéro de Carte",
                placeholder: "ENTREZ LE NUMÉRO DE VOTRE CARTE",
              ),
              SizedBox(height: screenHeight * 0.01),
              Align(
                alignment: Alignment.centerLeft,
                child: Text(
                  "Date d'expiration",
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF154478),
                  ),
                ),
              ),
              SizedBox(height: screenHeight * 0.01),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  SizedBox(
                    width: screenWidth * 0.20,
                    child: buildDropdownField(
                      label: "Jour",
                      initialValue: "1",
                      items: List.generate(31, (i) => "${i + 1}"),
                    ),
                  ),
                  SizedBox(
                    width: screenWidth * 0.36,
                    child: buildDropdownField(
                      label: "Mois",
                      initialValue: "Janvier",
                      items: const [
                        'Janvier','Février','Mars','Avril','Mai','Juin',
                        'Juillet','Août','Septembre','Octobre','Novembre','Décembre'
                      ],
                    ),
                  ),
                  SizedBox(
                    width: screenWidth * 0.25,
                    child: buildDropdownField(
                      label: "Année",
                      initialValue: "2025",
                      items: List.generate(15, (i) => "${2025 + i}"),
                    ),
                  ),
                ],
              ),
              SizedBox(height: screenHeight * 0.01),
              buildFormField(
                label: "Mot de passe",
                placeholder: "********",
                obscure: true,
              ),
              SizedBox(height: screenHeight * 0.01),
              Row(
                children: [
                  Expanded(
                    flex: 2,
                    child: buildDropdownField(
                      label: "Code",
                      initialValue: "+221",
                      items: const ["+221", "+44", "+1", "+33"],
                    ),
                  ),
                  SizedBox(width: screenWidth * 0.03),
                  Expanded(
                    flex: 4,
                    child: buildFormField(
                      label: "Numéro de Téléphone",
                      placeholder: "123 456 789",
                    ),
                  ),
                ],
              ),
              SizedBox(height: screenHeight * 0.03),
              SizedBox(
                width: screenWidth * 0.35,
                height: screenHeight * 0.05,
                child: ElevatedButton(
                  onPressed: () {},
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF154478),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(5),
                    ),
                  ),
                  child: const Text(
                    "LIER LA CARTE",
                    style: TextStyle(color: Colors.white),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
