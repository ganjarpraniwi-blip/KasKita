import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/user_model.dart';
import 'api_client.dart';

class UserService {
  final ApiClient _apiClient = ApiClient.instance;

  Future<List<UserModel>> getUsers() async {
    final response = await _apiClient.get('users');
    final body = jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode != 200) {
      throw Exception(body['message'] ?? 'Gagal memuat pengguna.');
    }

    final users = body['data'] as List<dynamic>;
    return users
        .map((user) => UserModel.fromJson(user as Map<String, dynamic>))
        .toList();
  }

  Future<String> createUser({
    required String name,
    required String email,
    required String password,
    required String role,
  }) async {
    final response = await _apiClient.postJson('users', {
      'name': name,
      'email': email,
      'password': password,
      'role': role,
    });
    return _messageFor(response, 'Pengguna berhasil dibuat.');
  }

  Future<String> updateUser(
    int id, {
    required String name,
    required String email,
    required String role,
    String? password,
  }) async {
    final fields = <String, dynamic>{
      'name': name,
      'email': email,
      'role': role,
    };
    if (password != null && password.isNotEmpty) {
      fields['password'] = password;
    }
    final response = await _apiClient.putJson('users/$id', fields);
    return _messageFor(response, 'Pengguna berhasil diperbarui.');
  }

  Future<String> deleteUser(int id) async {
    final response = await _apiClient.delete('users/$id');
    return _messageFor(response, 'Pengguna berhasil dihapus.');
  }

  String _messageFor(http.Response response, String successMessage) {
    final body = jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception(body['message'] ?? 'Permintaan gagal.');
    }
    return body['message']?.toString() ?? successMessage;
  }
}
