import 'package:africabank/models/compte.dart';
import 'package:africabank/models/utilisateur.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:africabank/widgets/confirmation_dialog.dart';

class SignUpScreen extends StatefulWidget {
  const SignUpScreen({super.key});

  @override
  State<SignUpScreen> createState() => _SignUpScreenState();
}

class _SignUpScreenState extends State<SignUpScreen> {
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _termsAccepted = false;
  bool _isLoading = false;
  bool _isPasswordVisible = false;

  Future<void> _signUp() async {
    if (!_termsAccepted) {
      showDialog(
        context: context,
        builder: (context) => ConfirmationDialog(
          title: "Conditions d'utilisation",
          content: "Veuillez accepter les conditions d'utilisation.",
          onConfirm: () {},
          showCancel: false,
          confirmText: "OK",
          icon: Icons.assignment_late,
          confirmColor: Colors.orange,
        ),
      );
      return;
    }

    final email = _emailController.text.trim();
    final password = _passwordController.text.trim();
    final name = _nameController.text.trim();
    final phone = _phoneController.text.trim();

    if (name.isEmpty || phone.isEmpty || email.isEmpty || password.isEmpty) {
       showDialog(
         context: context,
         builder: (context) => ConfirmationDialog(
           title: "Champs manquants",
           content: "Veuillez remplir tous les champs.",
           onConfirm: () {},
           showCancel: false,
           confirmText: "OK",
           icon: Icons.warning_amber_rounded,
           confirmColor: Colors.orange,
         ),
       );
      return;
    }

    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!emailRegex.hasMatch(email)) {
       showDialog(
         context: context,
         builder: (context) => ConfirmationDialog(
           title: "Email invalide",
           content: "Veuillez entrer une adresse email valide.",
           onConfirm: () {},
           showCancel: false,
           confirmText: "OK",
           icon: Icons.email,
           confirmColor: Colors.orange,
         ),
       );
      return;
    }

    if (password.length < 6) {
       showDialog(
         context: context,
         builder: (context) => ConfirmationDialog(
           title: "Mot de passe faible",
           content: "Le mot de passe doit contenir au moins 6 caractères.",
           onConfirm: () {},
           showCancel: false,
           confirmText: "OK",
           icon: Icons.lock_outline,
           confirmColor: Colors.orange,
         ),
       );
      return;
    }

    setState(() => _isLoading = true);

    try {
      final cleanPhone = phone.replaceAll(RegExp(r'\s+'), '');
      
      // Check both the entered format and the clean format in utilisateurs
      final phoneCheck = await FirebaseFirestore.instance
          .collection('utilisateurs')
          .where('numeroTelephone', whereIn: [phone, cleanPhone])
          .get();

      if (phoneCheck.docs.isNotEmpty) {
        if (mounted) {
          showDialog(
            context: context,
            builder: (context) => ConfirmationDialog(
              title: "Numéro déjà utilisé",
              content: "Ce numéro de téléphone est déjà lié à un compte africabank.",
              onConfirm: () {},
              showCancel: false,
              confirmText: "OK",
              icon: Icons.error_outline,
              confirmColor: Colors.red,
            ),
          );
          setState(() => _isLoading = false);
        }
        return;
      }

      // orphan transactions (Ghost User protection)
      final transactionCheckSource = await FirebaseFirestore.instance
          .collection('transactions')
          .where('compteSource', whereIn: [phone, cleanPhone])
          .limit(1)
          .get();

      final transactionCheckDest = await FirebaseFirestore.instance
          .collection('transactions')
          .where('compteDestination', whereIn: [phone, cleanPhone])
          .limit(1)
          .get();

      if (transactionCheckSource.docs.isNotEmpty || transactionCheckDest.docs.isNotEmpty) {
        if (mounted) {
           showDialog(
            context: context,
            builder: (context) => ConfirmationDialog(
              title: "Numéro déjà utilisé",
              content: "Ce numéro de téléphone est déjà lié à un compte africabank.",
              onConfirm: () {},
              showCancel: false,
              confirmText: "OK",
              icon: Icons.error_outline,
              confirmColor: Colors.red,
            ),
          );
          setState(() => _isLoading = false);
        }
        return;
      }

      final userCredential = await FirebaseAuth.instance.createUserWithEmailAndPassword(
        email: email,
        password: password,
      );

      final uid = userCredential.user!.uid;

      final nameParts = _nameController.text.trim().split(' ');
      final prenom = nameParts.first;
      final nom = nameParts.length > 1 ? nameParts.sublist(1).join(' ') : '';

      final utilisateur = Utilisateur(
        id: uid,
        prenom: prenom,
        nom: nom,
        numeroTelephone: _phoneController.text.trim(),
        adresse: '',
        email: _emailController.text.trim(),
        motDePasse: '',
      );

      await utilisateur.save();

      final compte = Compte.fromUtilisateur(
        id: uid,
        numeroTelephone: utilisateur.numeroTelephone,
      );
      await compte.save();

      if (mounted) {
        showDialog(
          context: context,
          barrierDismissible: false,
          builder: (context) => ConfirmationDialog(
            title: "Bienvenue !",
            content: "Votre compte a été bien créé.",
            onConfirm: () {
              context.go('/home');
            },
            showCancel: false,
            confirmText: "Commencer",
            icon: Icons.check_circle,
            confirmColor: Colors.green,
          ),
        );
      }

    } on FirebaseAuthException catch (e) {
      if (mounted) {
        showDialog(
          context: context,
          builder: (context) => ConfirmationDialog(
            title: "Erreur d'inscription",
            content: "Erreur: ${e.message}",
            onConfirm: () {},
            showCancel: false,
            confirmText: "OK",
            icon: Icons.error_outline,
            confirmColor: Colors.red,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        showDialog(
          context: context,
          builder: (context) => ConfirmationDialog(
            title: "Erreur inconnue",
            content: "Une erreur est survenue: $e",
            onConfirm: () {},
            showCancel: false,
            confirmText: "OK",
            icon: Icons.error_outline,
            confirmColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final screenHeight = MediaQuery.of(context).size.height;
    final screenWidth  = MediaQuery.of(context).size.width;

    return Scaffold(
      backgroundColor: Colors.white,
      body: SingleChildScrollView(
        child: Column(
          children: <Widget>[
            Container(
              height: screenHeight * 0.25,
              width: double.infinity,
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF154478), Color(0xFF154478)],
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                ),
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  SizedBox(height: screenHeight * 0.02),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: const [
                      Icon(Icons.account_balance, color: Colors.white, size: 55),
                      SizedBox(width: 20),
                      Icon(Icons.link, color: Colors.white, size: 35),
                      SizedBox(width: 20),
                      Icon(Icons.phone_android, color: Colors.white, size: 50),
                    ],
                  ),
                  SizedBox(height: screenHeight * 0.015),
                  const Text(
                    'Connectez-vous à votre compte bancaire',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: EdgeInsets.symmetric(horizontal: screenWidth * 0.12),
              child: Column(
                children: [
                  SizedBox(height: screenHeight * 0.04),
                  SizedBox(
                    height: screenHeight * 0.065,
                    child: TextFormField(
                      controller: _nameController,
                      textAlign: TextAlign.center,
                      decoration: InputDecoration(
                        hintText: 'Votre Nom',
                        prefixIcon: const Icon(Icons.person_outline),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(5),
                        ),
                      ),
                    ),
                  ),
                  SizedBox(height: screenHeight * 0.02),
                  SizedBox(
                    height: screenHeight * 0.065,
                    child: TextFormField(
                      controller: _phoneController,
                      textAlign: TextAlign.center,
                      decoration: InputDecoration(
                        hintText: 'Numéro de Téléphone',
                        prefixIcon: const Icon(Icons.account_balance_wallet_outlined),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(5),
                        ),
                      ),
                    ),
                  ),
                  SizedBox(height: screenHeight * 0.02),
                  SizedBox(
                    height: screenHeight * 0.065,
                    child: TextFormField(
                      controller: _emailController,
                      textAlign: TextAlign.center,
                      decoration: InputDecoration(
                        hintText: 'Email',
                        prefixIcon: const Icon(Icons.email_outlined),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(5),
                        ),
                      ),
                    ),
                  ),
                  SizedBox(height: screenHeight * 0.02),
                  SizedBox(
                    height: screenHeight * 0.065,
                    child: TextFormField(
                      controller: _passwordController,
                      obscureText: !_isPasswordVisible,
                      textAlign: TextAlign.center,
                      decoration: InputDecoration(
                        hintText: 'Mot de passe',
                        prefixIcon: const Icon(Icons.lock_outline),
                        suffixIcon: IconButton(
                          icon: Icon(
                            _isPasswordVisible ? Icons.visibility : Icons.visibility_off,
                            color: Colors.grey,
                          ),
                          onPressed: () {
                            setState(() {
                              _isPasswordVisible = !_isPasswordVisible;
                            });
                          },
                        ),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(5),
                        ),
                      ),
                    ),
                  ),
                  SizedBox(height: screenHeight * 0.01),
                  const Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      'Utilisez au moins 6 caractères avec un mélange de lettres,\n chiffres et symboles.',
                      style: TextStyle(
                        color: Color(0xFF2EC3EF),
                        fontSize: 13,
                      ),
                    ),
                  ),
                  SizedBox(height: screenHeight * 0.01),
                  Row(
                    children: [
                      Checkbox(
                        value: _termsAccepted,
                        onChanged: (val) => setState(() => _termsAccepted = val ?? false),
                      ),
                      const Expanded(
                        child: Text(
                          "En vous inscrivant, vous acceptez les conditions d'utilisation et la politique de confidentialité de la banque.",
                          style: TextStyle(fontSize: 13),
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: screenHeight * 0.03),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      SizedBox(
                        width: screenWidth * 0.35,
                        height: screenHeight * 0.05,
                        child: ElevatedButton(
                          onPressed: _isLoading ? null : _signUp,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF154478),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(5),
                            ),
                          ),
                          child: _isLoading 
                            ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : const Text('S\'INSCRIRE', style: TextStyle(color: Colors.white)),
                        ),
                      ),
                      SizedBox(width: screenWidth * 0.04),
                      SizedBox(
                        width: screenWidth * 0.35,
                        height: screenHeight * 0.05,
                        child: OutlinedButton(
                          onPressed: () => context.go('/'),
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(color: Color(0xFF154478)),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(5),
                            ),
                          ),
                          child: const Text('ANNULER', style: TextStyle(color: Color(0xFF154478))),
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: screenHeight * 0.02),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text("Déjà inscrit ? "),
                      TextButton(
                        onPressed: () => context.go('/'),
                        child: Text(
                          "SE CONNECTER",
                          style: TextStyle(
                            color: Color(0xFF2EC3EF),
                            decoration: TextDecoration.underline,
                            decorationColor: Color(0xFF2EC3EF),
                            decorationThickness: 1.5,
                          ),
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: screenHeight * 0.04),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}