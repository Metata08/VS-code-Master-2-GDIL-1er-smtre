import 'package:africabank/widgets/header.dart';
import 'package:africabank/models/notification.dart';
import 'package:africabank/services/notification_service.dart';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:intl/intl.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  final NotificationService _notificationService = NotificationService();
  late String _userId;
  List<NotificationModel> _cachedNotifications = [];
  bool _initialLoadComplete = false;

  @override
  void initState() {
    super.initState();
    final user = FirebaseAuth.instance.currentUser;
    _userId = user?.uid ?? '';
    _preloadNotifications();
  }

  Future<void> _preloadNotifications() async {
    try {
      final snapshot = await FirebaseFirestore.instance
          .collection('notifications')
          .where('userId', isEqualTo: _userId)
          .get();
      
      final notifications = snapshot.docs
          .map((doc) => NotificationModel.fromMap(doc.data(), doc.id))
          .toList();
      
      notifications.sort((a, b) => b.createdAt.compareTo(a.createdAt));
      
      if (mounted) {
        setState(() {
          _cachedNotifications = notifications;
          _initialLoadComplete = true;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _initialLoadComplete = true;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: CustomAppBar(
        title: "Notifications",
        showMenu: false,
        showBack: true,
      ),
      body: _buildContent(),
    );
  }

  Widget _buildContent() {
    if (!_initialLoadComplete) {
      return const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            CircularProgressIndicator(
              color: Color(0xFF154478),
            ),
            SizedBox(height: 20),
            Text(
              'Chargement des notifications...',
              style: TextStyle(color: Colors.grey),
            ),
          ],
        ),
      );
    }

    if (_cachedNotifications.isNotEmpty) {
      return _buildNotificationList(_cachedNotifications);
    }

    return StreamBuilder<List<NotificationModel>>(
      stream: _notificationService.getUserNotifications(_userId),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return _buildNotificationList(_cachedNotifications);
        }

        if (snapshot.hasError) {
          return _buildErrorState(snapshot.error.toString());
        }

        if (!snapshot.hasData || snapshot.data!.isEmpty) {
          return _buildEmptyState();
        }

        _cachedNotifications = snapshot.data!;
        
        return _buildNotificationList(snapshot.data!);
      },
    );
  }

  Widget _buildNotificationList(List<NotificationModel> notifications) {
    final unreadCount = notifications.where((n) => !n.isRead).length;
    
    return Column(
      children: [
        if (notifications.isNotEmpty)
          Container(
            color: Colors.white,
            padding: const EdgeInsets.all(16),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '$unreadCount notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}',
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF154478),
                    fontSize: 16,
                  ),
                ),
                if (unreadCount > 0)
                  TextButton(
                    onPressed: () async {
                      await _notificationService.markAllAsRead(_userId);
                      await _preloadNotifications();
                    },
                    child: const Text(
                      'Tout marquer comme lu',
                      style: TextStyle(
                        color: Color(0xFF154478),
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        
        if (notifications.isNotEmpty)
          Expanded(
            child: RefreshIndicator(
              color: const Color(0xFF154478),
              onRefresh: () async {
                await _preloadNotifications();
              },
              child: ListView.builder(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.only(bottom: 20),
                itemCount: notifications.length,
                itemBuilder: (context, index) {
                  final notification = notifications[index];
                  return _buildNotificationItem(notification);
                },
              ),
            ),
          )
        else
          Expanded(child: _buildEmptyState()),
      ],
    );
  }

  Widget _buildErrorState(String error) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.error_outline,
            size: 80,
            color: Colors.red,
          ),
          const SizedBox(height: 20),
          const Text(
            'Erreur de chargement',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: Colors.red,
            ),
          ),
          const SizedBox(height: 10),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 40),
            child: Text(
              error,
              style: const TextStyle(
                color: Colors.grey,
                fontSize: 14,
              ),
              textAlign: TextAlign.center,
            ),
          ),
          const SizedBox(height: 30),
          ElevatedButton(
            onPressed: _preloadNotifications,
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF154478),
              padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 12),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
            ),
            child: const Text(
              'Réessayer',
              style: TextStyle(color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.notifications_none_outlined,
              size: 100,
              color: Colors.grey[300],
            ),
            const SizedBox(height: 20),
            const Text(
              'Aucune notification',
              style: TextStyle(
                fontSize: 20,
                color: Colors.grey,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 10),
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 40),
              child: Text(
                'Vous serez notifié ici de toutes vos activités (transactions, paiements, etc.)',
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey,
                ),
                textAlign: TextAlign.center,
              ),
            ),
            const SizedBox(height: 30),
            ElevatedButton.icon(
              onPressed: () {
                Navigator.of(context).pop();
              },
              icon: const Icon(Icons.home_outlined),
              label: const Text('Retour à l\'accueil'),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF154478),
                foregroundColor: Colors.white,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildNotificationItem(NotificationModel notification) {
    final iconData = _getIconForType(notification.type);
    final iconColor = _getColorForType(notification.type);
    final timeAgo = _getTimeAgo(notification.createdAt);

    return Dismissible(
      key: Key(notification.id),
      direction: DismissDirection.endToStart,
      background: Container(
        color: Colors.red,
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 20),
        child: const Icon(
          Icons.delete_outline,
          color: Colors.white,
          size: 30,
        ),
      ),
      confirmDismiss: (direction) async {
        return await showDialog(
          context: context,
          builder: (context) => AlertDialog(
            title: const Text('Supprimer la notification'),
            content: const Text('Voulez-vous vraiment supprimer cette notification ?'),
            actions: [
              TextButton(
                onPressed: () => Navigator.of(context).pop(false),
                child: const Text('Annuler'),
              ),
              TextButton(
                onPressed: () => Navigator.of(context).pop(true),
                child: const Text(
                  'Supprimer',
                  style: TextStyle(color: Colors.red),
                ),
              ),
            ],
          ),
        );
      },
      onDismissed: (direction) {
        _notificationService.deleteNotification(notification.id);
        setState(() {
          _cachedNotifications.removeWhere((n) => n.id == notification.id);
        });
      },
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
        decoration: BoxDecoration(
          color: notification.isRead ? Colors.white : const Color(0xFFEFF7FF),
          borderRadius: BorderRadius.circular(12),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: ListTile(
          leading: Container(
            width: 45,
            height: 45,
            decoration: BoxDecoration(
              color: iconColor.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: Icon(
              iconData,
              color: iconColor,
              size: 22,
            ),
          ),
          title: Row(
            children: [
              Expanded(
                child: Text(
                  notification.title,
                  style: TextStyle(
                    fontWeight: notification.isRead
                        ? FontWeight.normal
                        : FontWeight.bold,
                    color: notification.isRead ? Colors.grey[700] : Colors.black,
                    fontSize: 15,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (!notification.isRead)
                Container(
                  width: 10,
                  height: 10,
                  decoration: const BoxDecoration(
                    color: Colors.blue,
                    shape: BoxShape.circle,
                  ),
                ),
            ],
          ),
          subtitle: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 4),
              Text(
                notification.message,
                style: TextStyle(
                  color: notification.isRead ? Colors.grey[600] : Colors.grey[700],
                  fontSize: 13,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 6),
              Text(
                timeAgo,
                style: const TextStyle(
                  fontSize: 11,
                  color: Colors.grey,
                ),
              ),
            ],
          ),
          onTap: () async {
            if (!notification.isRead) {
              await _notificationService.markAsRead(notification.id);
              setState(() {
                final index = _cachedNotifications.indexWhere((n) => n.id == notification.id);
                if (index != -1) {
                  _cachedNotifications[index] = NotificationModel(
                    id: notification.id,
                    userId: notification.userId,
                    title: notification.title,
                    message: notification.message,
                    type: notification.type,
                    isRead: true,
                    createdAt: notification.createdAt,
                    data: notification.data,
                    relatedId: notification.relatedId,
                  );
                }
              });
            }
            _handleNotificationTap(notification);
          },
        ),
      ),
    );
  }

  String _getTimeAgo(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date);

    if (difference.inSeconds < 60) {
      return 'À l\'instant';
    } else if (difference.inMinutes < 60) {
      return 'Il y a ${difference.inMinutes} min';
    } else if (difference.inHours < 24) {
      return 'Il y a ${difference.inHours} h';
    } else if (difference.inDays < 7) {
      return 'Il y a ${difference.inDays} j';
    } else {
      return DateFormat('dd/MM/yyyy').format(date);
    }
  }

  IconData _getIconForType(NotificationType type) {
    switch (type) {
      case NotificationType.TRANSACTION:
        return Icons.swap_horiz_rounded;
      case NotificationType.PAYMENT:
        return Icons.payment_rounded;
      case NotificationType.SECURITY:
        return Icons.security_rounded;
      case NotificationType.PROMOTION:
        return Icons.local_offer_rounded;
      case NotificationType.SYSTEM:
      default:
        return Icons.info_outline_rounded;
    }
  }

  Color _getColorForType(NotificationType type) {
    switch (type) {
      case NotificationType.TRANSACTION:
        return const Color(0xFF154478);
      case NotificationType.PAYMENT:
        return Colors.green.shade700;
      case NotificationType.SECURITY:
        return Colors.orange.shade700;
      case NotificationType.PROMOTION:
        return Colors.purple.shade700;
      case NotificationType.SYSTEM:
      default:
        return Colors.blue.shade700;
    }
  }

  void _handleNotificationTap(NotificationModel notification) {
    if (notification.relatedId != null) {
      switch (notification.type) {
        case NotificationType.TRANSACTION:
          break;
        case NotificationType.PAYMENT:
          break;
        default:
          break;
      }
    }
  }
}