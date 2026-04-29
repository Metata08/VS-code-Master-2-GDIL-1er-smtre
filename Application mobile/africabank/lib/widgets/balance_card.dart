import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class BalanceCard extends StatelessWidget {
  final double balance;
  final String currency;

  const BalanceCard({
    super.key,
    required this.balance,
    required this.currency,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(10),
      margin: const EdgeInsets.only(top: 10),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(25),
        boxShadow: const [
          BoxShadow(
            color: Colors.black12,
            blurRadius: 10,
            offset: Offset(0, 4),
          )
        ],
      ),
      width: 230,
      child: Column(
        children: [
          const Text(
            "SOLDE",
            style: TextStyle(
                fontSize: 14,
                color: Colors.grey,
                letterSpacing: 1.5,
                fontWeight: FontWeight.w500),
          ),
          const SizedBox(height: 5),
          Text(
            "$currency ${balance.toStringAsFixed(2)}",
            style: const TextStyle(
              fontSize: 28,
              color: Colors.black87,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          InkWell(
            onTap: () {
              context.push('/transaction_form');
            },
            borderRadius: BorderRadius.circular(18),
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 25),
              decoration: BoxDecoration(
                color: const Color(0xFF154478),
                borderRadius: BorderRadius.circular(18),
              ),
              child: const Text(
                "TRANSFÉRER",
                style: TextStyle(
                  color: Colors.white,
                  letterSpacing: 1.5,
                ),
              ),
            ),
          )
        ],
      ),
    );
  }
}
