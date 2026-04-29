import 'package:africabank/widgets/header.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class TransactionHubPage extends StatelessWidget {
  const TransactionHubPage({super.key});

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.of(context).size;
    final buttonHeight = size.height * 0.12;
    final buttonPadding = size.width * 0.05;

    return Scaffold(
      appBar: CustomAppBar(
        title: "Transactions",
        showMenu: true,
        showBack: true,
        onBack: () => context.pop(),
      ),
      body: Padding(
        padding: EdgeInsets.all(buttonPadding),
        child: Column(
          children: [
            _buildActionCard(
              context,
              Icons.swap_horiz,
              "Transférer",
              "/transaction_form",
              buttonHeight,
            ),
            SizedBox(height: buttonPadding),
            _buildActionCard(
              context,
              Icons.qr_code_scanner,
              "Scanner QR",
              "/transaction_qr",
              buttonHeight,
            ),
            SizedBox(height: buttonPadding),
            _buildActionCard(
              context,
              Icons.history,
              "Historique",
              "/transaction_suivant",
              buttonHeight,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionCard(
    BuildContext context,
    IconData icon,
    String label,
    String route,
    double height,
  ) {
    final width = MediaQuery.of(context).size.width;

    return InkWell(
      onTap: () => context.push(route),
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: const Color(0xFFEFF7FF),
          borderRadius: BorderRadius.circular(20),
        ),
        padding: EdgeInsets.symmetric(horizontal: width * 0.05),
        child: Row(
          children: [
            Icon(icon, size: height * 0.45, color: const Color(0xFF154478)),
            SizedBox(width: width * 0.05),
            Text(
              label,
              style: TextStyle(
                fontSize: height * 0.22,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
