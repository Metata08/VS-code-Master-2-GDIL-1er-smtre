import 'package:africabank/widgets/header.dart';
import 'package:africabank/widgets/confirmation_dialog.dart';
import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:go_router/go_router.dart';

class EditProfileScreen extends StatefulWidget {
  const EditProfileScreen({super.key});

  @override
  State<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends State<EditProfileScreen> {
  final _formKey = GlobalKey<FormState>();

  final prenomController = TextEditingController();
  final nomController = TextEditingController();
  final telephoneController = TextEditingController();
  final adresseController = TextEditingController();

  bool loading = true;
  bool saving = false;

  @override
  void initState() {
    super.initState();
    _loadUser();
  }

  Future<void> _loadUser() async {
    try {
      final user = FirebaseAuth.instance.currentUser;
      if (user == null) {
        if (mounted) context.go('/');
        return;
      }

      final doc = await FirebaseFirestore.instance
          .collection('utilisateurs')
          .doc(user.uid)
          .get();

      if (mounted && doc.exists) {
        final data = doc.data()!;
        prenomController.text = data['prenom'] ?? '';
        nomController.text = data['nom'] ?? '';
        telephoneController.text = data['numeroTelephone'] ?? '';
        adresseController.text = data['adresse'] ?? '';
      }
    } catch (e) {
      _showErrorDialog("Erreur de chargement des données du profil");
    } finally {
      if (mounted) {
        setState(() => loading = false);
      }
    }
  }

  void _showSuccessDialog() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => ConfirmationDialog(
        title: "Succès !",
        content: "✅ Profil mis à jour avec succès",
        confirmText: "OK",
        showCancel: false,
        icon: Icons.check_circle,
        confirmColor: Colors.green,
        onConfirm: () {
          context.pop();
        },
      ),
    );
  }

  void _showErrorDialog(String message) {
    showDialog(
      context: context,
      builder: (context) => ConfirmationDialog(
        title: "Erreur",
        content: message,
        onConfirm: () {},
        showCancel: false,
        confirmText: "OK",
        icon: Icons.error_outline,
        confirmColor: Colors.red,
      ),
    );
  }

  void _showConfirmDialog() {
    showDialog(
      context: context,
      builder: (context) => ConfirmationDialog(
        title: "Confirmer les modifications",
        content: "Êtes-vous sûr de vouloir modifier votre profil ?",
        confirmText: "Confirmer",
        icon: Icons.person_rounded,
        onConfirm: _executeSaveProfile,
      ),
    );
  }

  Future<void> _executeSaveProfile() async {
    if (saving) return;

    setState(() => saving = true);

    try {
      final user = FirebaseAuth.instance.currentUser;
      if (user == null) {
        _showErrorDialog("Utilisateur non connecté");
        setState(() => saving = false);
        return;
      }

      await FirebaseFirestore.instance
          .collection('utilisateurs')
          .doc(user.uid)
          .update({
        'prenom': prenomController.text.trim(),
        'nom': nomController.text.trim(),
        'numeroTelephone': telephoneController.text.trim(),
        'adresse': adresseController.text.trim(),
      });

      _showSuccessDialog();
      
    } on FirebaseException catch (e) {
      _showErrorDialog("Erreur lors de la sauvegarde: ${e.message ?? 'Échec de la mise à jour'}");
    } catch (e) {
      _showErrorDialog("Une erreur s'est produite lors de la sauvegarde");
    } finally {
      if (mounted) {
        setState(() => saving = false);
      }
    }
  }

  void _saveProfile() async {
    if (!_formKey.currentState!.validate()) return;
    
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) {
      _showErrorDialog("Utilisateur non connecté");
      return;
    }

    try {
      final doc = await FirebaseFirestore.instance
          .collection('utilisateurs')
          .doc(user.uid)
          .get();

      if (doc.exists) {
        final data = doc.data()!;
        final currentPrenom = data['prenom'] ?? '';
        final currentNom = data['nom'] ?? '';
        final currentAdresse = data['adresse'] ?? '';

        if (prenomController.text.trim() == currentPrenom &&
            nomController.text.trim() == currentNom &&
            adresseController.text.trim() == currentAdresse) {
          _showErrorDialog("Aucune modification détectée");
          return;
        }
      }

      _showConfirmDialog();
      
    } catch (e) {
      _showErrorDialog("Erreur lors de la vérification des données");
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: CustomAppBar(
        title: "Modifier Profil",
        showMenu: false,
        showBack: true,
      ),
      body: loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextFormField(
                controller: telephoneController,
                decoration: InputDecoration(
                  labelText: "Téléphone",
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                  filled: true,
                  fillColor: Colors.grey[100],
                  prefixIcon: const Icon(Icons.phone, color: Colors.grey),
                ),
                readOnly: true,
                enabled: true,
              ),
              const SizedBox(height: 15),

              _field("Prénom", prenomController, Icons.person_outline),
              const SizedBox(height: 15),

              _field("Nom", nomController, Icons.person_outline),
              const SizedBox(height: 15),

              _field("Adresse", adresseController, Icons.home_outlined),

              const SizedBox(height: 10),
              const Text(
                "Note: Le numéro de téléphone ne peut pas être modifié",
                style: TextStyle(
                  color: Colors.grey,
                  fontSize: 12,
                ),
              ),

              const SizedBox(height: 30),

              Center(
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF154478),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 40,
                      vertical: 14,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  onPressed: saving ? null : _saveProfile,
                  child: saving
                      ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: Colors.white,
                    ),
                  )
                      : const Text("ENREGISTRER LES MODIFICATIONS"),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _field(String label, TextEditingController controller, IconData icon) {
    return TextFormField(
      controller: controller,
      decoration: InputDecoration(
        labelText: label,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
        ),
        prefixIcon: Icon(icon, color: Colors.grey),
      ),
      validator: (value) {
        if (value == null || value.isEmpty) {
          return "Ce champ est obligatoire";
        }
        return null;
      },
    );
  }

  @override
  void dispose() {
    prenomController.dispose();
    nomController.dispose();
    telephoneController.dispose();
    adresseController.dispose();
    super.dispose();
  }
}