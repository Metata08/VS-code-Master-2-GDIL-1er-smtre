import 'package:africabank/widgets/clavier.dart';
import 'package:flutter/material.dart';
import 'package:africabank/widgets/header.dart';

class ExchangeScreen extends StatefulWidget {
  const ExchangeScreen({super.key});

  @override
  _ExchangeScreenState createState() => _ExchangeScreenState();
}

class _ExchangeScreenState extends State<ExchangeScreen> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  final List<String> _currencies = ['\$', '£', '€', '¥'];
  late String _fromCurrency;
  late String _toCurrency;
  String _inputValue = "1000";

  final Map<String, double> _exchangeRates = {
    '\$ to £': 0.78,  '\$ to €': 0.92,  '\$ to ¥': 150.5,
    '£ to \$': 1.28,  '£ to €': 1.18,  '£ to ¥': 192.8,
    '€ to \$': 1.08,  '€ to £': 0.85,  '€ to ¥': 163.5,
    '¥ to \$': 0.0066, '¥ to £': 0.0052, '¥ to €': 0.0061,
  };

  @override
  void initState() {
    super.initState();
    _fromCurrency = _currencies[0];
    _toCurrency = _currencies[1];
  }

  void _onKeyPressed(String value) {
    setState(() {
      if (value == 'x') {
        _inputValue = _inputValue.isNotEmpty ? _inputValue.substring(0, _inputValue.length - 1) : "";
      } else {
        if (_inputValue == "0" && value != "00") _inputValue = "";
        if (_inputValue == "0" && value == "00") return;
        _inputValue += value;
      }
      if (_inputValue.isEmpty) _inputValue = "0";
    });
  }

  String _formatCurrency(String value) {
    if (value.isEmpty || value == "0") return "0.00";
    final number = double.parse(value);
    return number.toStringAsFixed(2).replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]},');
  }

  double _getRate() {
    if (_fromCurrency == _toCurrency) return 1.0;
    return _exchangeRates['$_fromCurrency to $_toCurrency'] ?? 0.0;
  }

  @override
  Widget build(BuildContext context) {
    const Color primaryBlue = Color(0xFF0D47A1);
    const Color lightBlue = Color(0xFF4FC3F7);

    final double fromAmount = double.tryParse(_inputValue) ?? 0.0;
    final double currentRate = _getRate();
    final double toAmount = fromAmount * currentRate;

    return Scaffold(
      key: _scaffoldKey,
      appBar: CustomAppBar(
        title: "Change",
        showMenu: true,
        showBack: true,
        onMenu: () => _scaffoldKey.currentState!.openDrawer(),
        onSettings: () {},
      ),
      drawer: buildAppDrawer(context),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 20.0),
              child: Column(
                children: [
                  _buildCurrencyVisual(_fromCurrency, _toCurrency, primaryBlue, lightBlue),
                  const SizedBox(height: 40),
                  _buildAmountInput(
                    currencies: _currencies,
                    selectedCurrency: _fromCurrency,
                    amount: _formatCurrency(_inputValue),
                    onCurrencyChanged: (newCurrency) {
                      if (newCurrency != null) setState(() => _fromCurrency = newCurrency);
                    },
                    isFrom: true,
                  ),
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 8.0),
                    child: Text('CONVERTIR EN', style: TextStyle(color: Colors.grey, fontSize: 12)),
                  ),
                  _buildAmountInput(
                    currencies: _currencies,
                    selectedCurrency: _toCurrency,
                    amount: _formatCurrency(toAmount.toString()),
                    onCurrencyChanged: (newCurrency) {
                       if (newCurrency != null) setState(() => _toCurrency = newCurrency);
                    },
                    isFrom: false,
                  ),
                ],
              ),
            ),
          ),
          CustomKeypad(onKeyPressed: _onKeyPressed),
        ],
      ),
    );
  }

  Widget _buildCurrencyVisual(String from, String to, Color primaryBlue, Color lightBlue) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        CircleAvatar(radius: 30, backgroundColor: primaryBlue, child: Text(from, style: const TextStyle(color: Colors.white, fontSize: 24))),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16.0),
          child: Column(
            children: [
              Icon(Icons.arrow_forward, color: primaryBlue, size: 28),
              Icon(Icons.arrow_back, color: primaryBlue, size: 28),
            ],
          ),
        ),
        CircleAvatar(radius: 30, backgroundColor: lightBlue, child: Text(to, style: const TextStyle(color: Colors.white, fontSize: 24))),
      ],
    );
  }

  Widget _buildAmountInput({
    required List<String> currencies,
    required String selectedCurrency,
    required String amount,
    required ValueChanged<String?> onCurrencyChanged,
    required bool isFrom,
  }) {
    return Row(
      children: [
        Container(
          width: 90,
          padding: const EdgeInsets.symmetric(horizontal: 8.0),
          decoration: BoxDecoration(
            border: Border.all(color: Colors.grey.shade400, width: 1.5),
            borderRadius: BorderRadius.circular(8),
          ),
          child: DropdownButtonHideUnderline(
            child: DropdownButton<String>(
              value: selectedCurrency,
              isExpanded: true,
              icon: const Icon(Icons.arrow_drop_down, color: Colors.grey),
              items: currencies.map((String currency) {
                return DropdownMenuItem<String>(
                  value: currency,
                  child: Center(child: Text(currency, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold))),
                );
              }).toList(),
              onChanged: onCurrencyChanged,
            ),
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
            decoration: BoxDecoration(
              color: isFrom ? Colors.white : Colors.grey.shade100,
              border: Border.all(color: Colors.grey.shade400, width: 1.5),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              amount,
              textAlign: TextAlign.right,
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: isFrom ? const Color(0xFF0D47A1) : Colors.black87,
              ),
            ),
          ),
        ),
      ],
    );
  }
}
