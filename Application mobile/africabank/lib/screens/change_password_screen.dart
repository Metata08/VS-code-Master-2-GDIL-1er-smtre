import 'package:africabank/widgets/header.dart';
import 'package:africabank/widgets/confirmation_dialog.dart';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:go_router/go_router.dart';

class ChangePasswordPage extends StatefulWidget {
  const ChangePasswordPage({super.key});

  @override
  State<ChangePasswordPage> createState() => _ChangePasswordPageState();
}

class _ChangePasswordPageState extends State<ChangePasswordPage> {
  final _formKey = GlobalKey<FormState>();

  final currentPasswordController = TextEditingController();
  final newPasswordController = TextEditingController();
  final confirmPasswordController = TextEditingController();

  bool loading = false;
  bool _obscureCurrentPassword = true;
  bool _obscureNewPassword = true;
  bool _obscureConfirmPassword = true;

  void _showSuccessDialog() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => ConfirmationDialog(
        title: "Succès !",
        content: "✅ Mot de passe modifié avec succès",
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

  void _showErrorDialog(String message, {bool isWarning = false}) {
    showDialog(
      context: context,
      builder: (context) => ConfirmationDialog(
        title: isWarning ? "Attention" : "Erreur",
        content: message,
        onConfirm: () {},
        showCancel: false,
        confirmText: "OK",
        icon: isWarning ? Icons.warning_amber_rounded : Icons.error_outline,
        confirmColor: isWarning ? Colors.orange : Colors.red,
      ),
    );
  }

  void _showConfirmDialog() {
    showDialog(
      context: context,
      builder: (context) => ConfirmationDialog(
        title: "Confirmer le changement",
        content: "Êtes-vous sûr de vouloir modifier votre mot de passe ?",
        confirmText: "Confirmer",
        icon: Icons.lock_rounded,
        onConfirm: _executePasswordChange,
      ),
    );
  }

  Future<void> _executePasswordChange() async {
    setState(() => loading = true);

    final user = FirebaseAuth.instance.currentUser;
    final email = user?.email;

    if (user == null || email == null) {
      setState(() => loading = false);
      _showErrorDialog("Utilisateur non connecté");
      return;
    }

    try {
      final credential = EmailAuthProvider.credential(
        email: email,
        password: currentPasswordController.text.trim(),
      );

      await user.reauthenticateWithCredential(credential);
      await user.updatePassword(newPasswordController.text.trim());

      _showSuccessDialog();
      
    } on FirebaseAuthException catch (e) {
      String errorMessage = "Erreur lors du changement de mot de passe";

      switch (e.code) {
        case 'wrong-password':
          errorMessage = "Mot de passe actuel incorrect";
          break;
        case 'weak-password':
          errorMessage = "Le nouveau mot de passe est trop faible";
          break;
        case 'requires-recent-login':
          errorMessage = "Veuillez vous reconnecter pour changer votre mot de passe";
          break;
        default:
          errorMessage = e.message ?? errorMessage;
      }

      _showErrorDialog(errorMessage, isWarning: e.code == 'weak-password');
    } catch (e) {
      _showErrorDialog("Une erreur s'est produite");
    } finally {
      if (mounted) {
        setState(() => loading = false);
      }
    }
  }

  void _changePassword() async {
    if (!_formKey.currentState!.validate()) return;
    
    if (newPasswordController.text.trim().length < 6) {
      _showErrorDialog("Le mot de passe doit contenir au moins 6 caractères", isWarning: true);
      return;
    }
    
    if (newPasswordController.text.trim() != confirmPasswordController.text.trim()) {
      _showErrorDialog("Les mots de passe ne correspondent pas", isWarning: true);
      return;
    }

    if (currentPasswordController.text.trim() == newPasswordController.text.trim()) {
      _showErrorDialog("Le nouveau mot de passe doit être différent de l'ancien", isWarning: true);
      return;
    }

    _showConfirmDialog();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: CustomAppBar(
        title: "Changer le mot de passe",
        showMenu: false,
        showBack: true,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _passwordField(
                controller: currentPasswordController,
                label: "Mot de passe actuel",
                obscureText: _obscureCurrentPassword,
                onToggleVisibility: () {
                  setState(() {
                    _obscureCurrentPassword = !_obscureCurrentPassword;
                  });
                },
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return "Veuillez entrer votre mot de passe actuel";
                  }
                  return null;
                },
              ),
              const SizedBox(height: 15),

              _passwordField(
                controller: newPasswordController,
                label: "Nouveau mot de passe",
                obscureText: _obscureNewPassword,
                onToggleVisibility: () {
                  setState(() {
                    _obscureNewPassword = !_obscureNewPassword;
                  });
                },
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return "Veuillez entrer un nouveau mot de passe";
                  }
                  return null;
                },
              ),
              const SizedBox(height: 15),

              _passwordField(
                controller: confirmPasswordController,
                label: "Confirmer le nouveau mot de passe",
                obscureText: _obscureConfirmPassword,
                onToggleVisibility: () {
                  setState(() {
                    _obscureConfirmPassword = !_obscureConfirmPassword;
                  });
                },
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return "Veuillez confirmer votre mot de passe";
                  }
                  return null;
                },
              ),

              const SizedBox(height: 10),
              const Text(
                "Le mot de passe doit contenir au moins 6 caractères",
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
                  ),
                  onPressed: loading ? null : _changePassword,
                  child: loading
                      ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: Colors.white,
                    ),
                  )
                      : const Text("MODIFIER LE MOT DE PASSE"),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _passwordField({
    required TextEditingController controller,
    required String label,
    required bool obscureText,
    required VoidCallback onToggleVisibility,
    required String? Function(String?) validator,
  }) {
    return TextFormField(
      controller: controller,
      obscureText: obscureText,
      decoration: InputDecoration(
        labelText: label,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
        ),
        suffixIcon: IconButton(
          icon: Icon(
            obscureText ? Icons.visibility_off : Icons.visibility,
            color: Colors.grey,
          ),
          onPressed: onToggleVisibility,
        ),
      ),
      validator: validator,
    );
  }

  @override
  void dispose() {
    currentPasswordController.dispose();
    newPasswordController.dispose();
    confirmPasswordController.dispose();
    super.dispose();
  }
}