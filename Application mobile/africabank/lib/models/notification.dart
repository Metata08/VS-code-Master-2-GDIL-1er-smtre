enum NotificationType {
  TRANSACTION,
  PAYMENT,
  SYSTEM,
  SECURITY,
  PROMOTION
}

class NotificationModel {
  final String id;
  final String userId;
  final String title;
  final String message;
  final NotificationType type;
  final bool isRead;
  final DateTime createdAt;
  final Map<String, dynamic>? data;
  final String? relatedId;

  NotificationModel({
    required this.id,
    required this.userId,
    required this.title,
    required this.message,
    required this.type,
    this.isRead = false,
    required this.createdAt,
    this.data,
    this.relatedId,
  });

  factory NotificationModel.fromMap(Map<String, dynamic> data, String id) {
    return NotificationModel(
      id: id,
      userId: data['userId'] ?? '',
      title: data['title'] ?? '',
      message: data['message'] ?? '',
      type: _stringToNotificationType(data['type'] ?? 'SYSTEM'),
      isRead: data['isRead'] ?? false,
      createdAt: DateTime.tryParse(data['createdAt'] ?? '') ?? DateTime.now(),
      data: data['data'] != null ? Map<String, dynamic>.from(data['data']) : null,
      relatedId: data['relatedId'],
    );
  }

  static NotificationType _stringToNotificationType(String type) {
    switch (type) {
      case 'TRANSACTION': return NotificationType.TRANSACTION;
      case 'PAYMENT': return NotificationType.PAYMENT;
      case 'SECURITY': return NotificationType.SECURITY;
      case 'PROMOTION': return NotificationType.PROMOTION;
      default: return NotificationType.SYSTEM;
    }
  }

  Map<String, dynamic> toMap() {
    return {
      'userId': userId,
      'title': title,
      'message': message,
      'type': type.name,
      'isRead': isRead,
      'createdAt': createdAt.toIso8601String(),
      'data': data,
      'relatedId': relatedId,
    };
  }
}