import 'package:africabank/models/notification.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class NotificationService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  Future<void> createNotification({
    required String title,
    required String message,
    required NotificationType type,
    required String userId,
    Map<String, dynamic>? data,
    String? relatedId,
  }) async {
    try {
      final notificationId = _firestore.collection('notifications').doc().id;
      final notification = NotificationModel(
        id: notificationId,
        userId: userId,
        title: title,
        message: message,
        type: type,
        isRead: false,
        createdAt: DateTime.now(),
        data: data,
        relatedId: relatedId,
      );

      await _firestore
          .collection('notifications')
          .doc(notificationId)
          .set(notification.toMap());
    } catch (e) {}
  }

  Stream<List<NotificationModel>> getUserNotifications(String userId) {
    return _firestore
        .collection('notifications')
        .where('userId', isEqualTo: userId)
        .snapshots()
        .map((snapshot) {
          final notifications = snapshot.docs
              .map((doc) => NotificationModel.fromMap(doc.data(), doc.id))
              .toList();
          
          notifications.sort((a, b) => b.createdAt.compareTo(a.createdAt));
          
          return notifications;
        });
  }

  Future<List<NotificationModel>> getInitialNotifications(String userId) async {
    try {
      final snapshot = await _firestore
          .collection('notifications')
          .where('userId', isEqualTo: userId)
          .get();
      
      final notifications = snapshot.docs
          .map((doc) => NotificationModel.fromMap(doc.data(), doc.id))
          .toList();
      
      notifications.sort((a, b) => b.createdAt.compareTo(a.createdAt));
      
      return notifications;
    } catch (e) {
      return [];
    }
  }

  Future<void> markAsRead(String notificationId) async {
    await _firestore
        .collection('notifications')
        .doc(notificationId)
        .update({'isRead': true});
  }

  Future<void> markAllAsRead(String userId) async {
    final snapshot = await _firestore
        .collection('notifications')
        .where('userId', isEqualTo: userId)
        .where('isRead', isEqualTo: false)
        .get();

    final batch = _firestore.batch();
    for (var doc in snapshot.docs) {
      batch.update(doc.reference, {'isRead': true});
    }
    await batch.commit();
  }

  Future<void> deleteNotification(String notificationId) async {
    await _firestore
        .collection('notifications')
        .doc(notificationId)
        .delete();
  }

  Stream<int> getUnreadCount(String userId) {
    return _firestore
        .collection('notifications')
        .where('userId', isEqualTo: userId)
        .where('isRead', isEqualTo: false)
        .snapshots()
        .map((snapshot) => snapshot.docs.length);
  }

  Future<void> sendTransactionNotification({
    required String senderId,
    required String recipientId,
    required double amount,
    required String currency,
    String? transactionId,
  }) async {
    await createNotification(
      title: 'Transfert envoyé',
      message: 'Vous avez envoyé $amount $currency',
      type: NotificationType.TRANSACTION,
      userId: senderId,
      relatedId: transactionId,
      data: {
        'amount': amount,
        'currency': currency,
        'type': 'DEBIT',
      },
    );

    await createNotification(
      title: 'Transfert reçu',
      message: 'Vous avez reçu $amount $currency',
      type: NotificationType.TRANSACTION,
      userId: recipientId,
      relatedId: transactionId,
      data: {
        'amount': amount,
        'currency': currency,
        'type': 'CREDIT',
      },
    );
  }

  Future<void> sendPaymentNotification({
    required String userId,
    required double montant,
    required String provider,
    required String transactionId,
  }) async {
    await createNotification(
      title: 'Paiement effectué',
      message: 'Paiement de $montant XOF pour $provider',
      type: NotificationType.PAYMENT,
      userId: userId,
      relatedId: transactionId,
      data: {
        'amount': montant,
        'provider': provider,
      },
    );
  }

  Future<void> sendSecurityNotification({
    required String userId,
    required String message,
  }) async {
    await createNotification(
      title: 'Sécurité',
      message: message,
      type: NotificationType.SECURITY,
      userId: userId,
    );
  }
}
