import 'package:africabank/screens/change_password_screen.dart';
import 'package:africabank/screens/edit_profile_page.dart';
import 'package:africabank/screens/exchange_screen.dart';
import 'package:africabank/screens/forgot_password_screen.dart';
import 'package:africabank/screens/home_screen.dart';
import 'package:africabank/screens/notification_screen.dart';
import 'package:africabank/screens/payment_form_screen.dart';
import 'package:africabank/screens/signup_screen.dart';
import 'package:africabank/screens/dashboard_screen.dart';
import 'package:africabank/screens/account_screen.dart';
import 'package:africabank/screens/addcard_screen.dart';
import 'package:africabank/screens/settings_page.dart';
import 'package:africabank/screens/transactionmain_screen.dart';
import 'package:africabank/screens/payment_screen.dart';
import 'package:africabank/screens/transaction_formular_screen.dart';
import 'package:africabank/screens/transaction_qr_screen.dart';
import 'package:africabank/screens/transaction_suivant.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:go_router/go_router.dart';

final List<String> protectedRoutes = [
  '/home',
  '/account',
  '/addcard',
  '/settings',
  '/transaction',
  '/payment',
  '/transaction_suivant',
  '/transaction_form',
  '/transaction_qr',
  '/exchange',
  '/payment_form',
  '/edit-profile',
  '/change-password',
  '/notifications',
];

final GoRouter router = GoRouter(
  redirect: (context, state) {
    User? user;
    try {
      user = FirebaseAuth.instance.currentUser;
    } catch (e) {}
    final bool loggedIn = user != null;

    if (!loggedIn && protectedRoutes.contains(state.uri.toString())) {
      return '/';
    }

    if (loggedIn && (state.uri.toString() == '/' || state.uri.toString() == '/signup')) {
      return '/home';
    }

    return null;
  },
  routes: [
    GoRoute(
      path: '/',
      name: 'login',
      builder: (context, state) => HomeScreen(),
    ),
    GoRoute(
      path: '/signup',
      name: 'signup',
      builder: (context, state) => SignUpScreen(),
    ),
    GoRoute(
      path: '/forgot_password',
      name: 'forgot_password',
      builder: (context, state) => const ForgotPasswordScreen(),
    ),
    GoRoute(
      path: '/home',
      name: 'home',
      builder: (context, state) => TransactionPage(),
    ),
    GoRoute(
      path: '/account',
      name: 'Account',
      builder: (context, state) => AccountScreen(),
    ),
    GoRoute(
      path: '/addcard',
      name: 'AddCard',
      builder: (context, state) => AddCardScreen(),
    ),
    GoRoute(
      path: '/edit-profile',
      builder: (context, state) => EditProfileScreen(),
    ),
    GoRoute(
      path: '/change-password',
      builder: (context, state) => const ChangePasswordPage(),
    ),
    GoRoute(
      path: '/settings',
      name: 'Settings',
      builder: (context, state) => SettingsPage(),
    ),
    GoRoute(
      path: '/transaction',
      name: 'Transaction',
      builder: (context, state) => TransactionHubPage(),
    ),
    GoRoute(
      path: '/payment',
      name: 'Payment',
      builder: (context, state) => PaymentScreen(),
    ),
    GoRoute(
      path: '/transaction_suivant',
      name: 'Transaction_suivant',
      builder: (context, state) => TransactionSuivant(),
    ),
    GoRoute(
      path: '/transaction_form',
      name: 'T',
      builder: (context, state) => TransactionFormScreen(),
    ),
    GoRoute(
      path: '/transaction_qr',
      name: 'T1',
      builder: (context, state) => QrScreen(),
    ),
    GoRoute(
      path: '/exchange',
      name: 'Exchange',
      builder: (context, state) => ExchangeScreen(),
    ),
    GoRoute(
      path: '/payment_form',
      name: 'PaymentForm',
      builder: (context, state) => const PaymentFormScreen(),
    ),
    GoRoute(
      path: '/notifications',
      name: 'notifications',
      builder: (context, state) => const NotificationsScreen(),
    ),
  ],
);
