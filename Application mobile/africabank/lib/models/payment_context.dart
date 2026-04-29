import 'enums.dart';

class PaymentContext {
  final TypeFacture typeFacture;
  final String fournisseur;
  final String label;

  const PaymentContext({
    required this.typeFacture,
    required this.fournisseur,
    required this.label,
  });

  Map<String, dynamic> toMap() {
    return {
      'typeFacture': typeFacture.name,
      'fournisseur': fournisseur,
      'label': label,
    };
  }

  factory PaymentContext.fromMap(Map<String, dynamic> map) {
    return PaymentContext(
      typeFacture: TypeFacture.values.firstWhere(
        (e) => e.name == map['typeFacture'],
      ),
      fournisseur: map['fournisseur'] as String,
      label: map['label'] as String,
    );
  }

  @override
  String toString() {
    return 'PaymentContext(typeFacture: ${typeFacture.name}, fournisseur: $fournisseur, label: $label)';
  }
}
