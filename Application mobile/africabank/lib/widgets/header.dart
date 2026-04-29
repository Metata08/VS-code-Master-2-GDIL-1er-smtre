import 'package:africabank/widgets/confirmation_dialog.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:firebase_auth/firebase_auth.dart';

class CustomAppBar extends StatelessWidget implements PreferredSizeWidget {
  final String title;
  final bool showMenu;
  final bool showBack;
  final VoidCallback? onMenu;
  final VoidCallback? onBack;
  final VoidCallback? onSettings;

  const CustomAppBar({
    super.key,
    required this.title,
    this.showMenu = false,
    this.showBack = false,
    this.onMenu,
    this.onBack,
    this.onSettings,
  });

  @override
  Widget build(BuildContext context) {
    return AppBar(
      backgroundColor: const Color(0xFF154478),
      leading: showBack
          ? IconButton(
              icon: const Icon(
                Icons.navigate_before,
                size: 40,
                color: Color(0xFFFCFDFD),
              ),
              onPressed: onBack ?? () => context.pop(),
            )
          : IconButton(
              icon: const Icon(
                Icons.menu,
                size: 40,
                color: Color(0xFFFCFDFD),
              ),
              onPressed: onMenu,
            ),
      title: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            title,
            style: const TextStyle(color: Color(0xFFFCFDFD), fontSize: 25),
          ),
          IconButton(
            icon: const Icon(
              Icons.settings,
              size: 40,
              color: Color(0xFFFCFDFD),
            ),
            onPressed: () => context.push('/settings'),
          ),
        ],
      ),
    );
  }

  @override
  Size get preferredSize => const Size.fromHeight(kToolbarHeight);
}

Drawer buildAppDrawer(BuildContext context) {
  return Drawer(
    child: SafeArea(
      bottom: true,
      top: false,
      left: false,
      right: false,
      minimum: EdgeInsets.only(
        bottom: MediaQuery.of(context).padding.bottom > 0 
            ? MediaQuery.of(context).padding.bottom 
            : 16.0,
      ),
      child: Column(
        children: [
          DrawerHeader(
            decoration: BoxDecoration(
              color: const Color(0xFF154478),
              image: const DecorationImage(
                image: AssetImage('images/logo.jpeg'),
                fit: BoxFit.fill,
                colorFilter: ColorFilter.mode(
                  Color(0xFF154478),
                  BlendMode.darken,
                ),
              ),
            ),
            child: Container(),
          ),

          Expanded(
            child: ListView(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).padding.bottom,
              ),
              children: [
                ListTile(
                  leading: const Icon(Icons.person),
                  title: const Text("COMPTE"),
                  onTap: () {
                    Navigator.pop(context);
                    context.push('/account');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.credit_card),
                  title: const Text("AJOUTER CARTE"),
                  onTap: () {
                    Navigator.pop(context);
                    context.push('/addcard');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.receipt_long),
                  title: const Text("TRANSACTIONS"),
                  onTap: () {
                    Navigator.pop(context);
                    context.push('/transaction');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.payment),
                  title: const Text("PAIEMENT"),
                  onTap: () {
                    Navigator.pop(context);
                    context.push('/payment');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.swap_horiz),
                  title: const Text("CHANGE"),
                  onTap: () {
                    Navigator.pop(context);
                    context.push('/exchange');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.notifications),
                  title: const Text("NOTIFICATIONS"),
                  onTap: () {
                    Navigator.pop(context);
                    context.push('/notifications');
                  },
                ),
              ],
            ),
          ),

          Padding(
            padding: const EdgeInsets.all(12),
            child: ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red.withOpacity(0.1),
                foregroundColor: Colors.red,
                elevation: 0,
                minimumSize: const Size(double.infinity, 48),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              icon: const Icon(Icons.logout),
              label: const Text(
                "Déconnexion",
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              onPressed: () {
                showDialog(
                  context: context,
                  builder: (context) => ConfirmationDialog(
                    title: "Déconnexion",
                    content: "Voulez-vous vraiment vous déconnecter ?",
                    confirmText: "Oui, quitter",
                    confirmColor: Colors.redAccent,
                    icon: Icons.logout,
                    onConfirm: () async {
                      await FirebaseAuth.instance.signOut();
                      if (context.mounted) context.go('/');
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    ),
  );
}