import 'package:cloud_firestore/cloud_firestore.dart';
import 'enums.dart';

class Paiement {
  final String id;
  final TypeFacture typeFacture;
  final String fournisseur;
  final double montant;
  StatutPaiement statut;
  final DateTime dateCreation;

  Paiement({
    required this.id,
    required this.typeFacture,
    required this.fournisseur,
    required this.montant,
    required this.statut,
    required this.dateCreation,
  });

  // =====================
  // MÉTHODES UML
  // =====================

  Future<void> payerFacture() async {
    statut = StatutPaiement.PAYE;
    await save();
  }

  Future<void> annulerPaiement() async {
    statut = StatutPaiement.ECHOUE;
    await save();
  }

  // =====================
  // SAUVEGARDE FIREBASE
  // =====================

  Future<void> save() async {
    await FirebaseFirestore.instance
        .collection('paiements')
        .doc(id)
        .set(toMap());
  }

  Map<String, dynamic> toMap() {
    return {
      'typeFacture': typeFacture.name,
      'fournisseur': fournisseur,
      'montant': montant,
      'statut': statut.name,
      'dateCreation': dateCreation.toIso8601String(),
    };
  }
}
