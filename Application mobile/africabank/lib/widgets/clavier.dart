import 'package:flutter/material.dart';

class CustomKeypad extends StatelessWidget {
  final Function(String) onKeyPressed;

  const CustomKeypad({super.key, required this.onKeyPressed});

  @override
  Widget build(BuildContext context) {
    const Color primaryBlue = Color(0xFF0D47A1);
    final Color borderColor = Colors.blue.shade700; 

    final List<String> keys = [
      '1', '2', '3',
      '4', '5', '6',
      '7', '8', '9',
      '00', '0', 'x',
    ];

    Widget buildKey(String key) {
      return InkWell(
        onTap: () => onKeyPressed(key),
        splashColor: Colors.blue.withOpacity(0.4), 
        child: SizedBox(
          height: 60, 
          child: Center(
            child: key == 'x'
                ? const Icon(Icons.backspace_outlined, color: Colors.white, size: 24)
                : Text(
                    key,
                    style: const TextStyle(color: Colors.white, fontSize: 26, fontWeight: FontWeight.w400),
                  ),
          ),
        ),
      );
    }

    return Container(
      color: primaryBlue,
      child: Table(
        border: TableBorder.all(
          color: borderColor,
          width: 1.0,
        ),
        children: [
          TableRow(children: [
            buildKey(keys[0]),
            buildKey(keys[1]),
            buildKey(keys[2]),
          ]),
          TableRow(children: [
            buildKey(keys[3]),
            buildKey(keys[4]),
            buildKey(keys[5]),
          ]),
          TableRow(children: [
            buildKey(keys[6]),
            buildKey(keys[7]),
            buildKey(keys[8]),
          ]),
          TableRow(children: [
            buildKey(keys[9]),
            buildKey(keys[10]),
            buildKey(keys[11]),
          ]),
        ],
      ),
    );
  }
}