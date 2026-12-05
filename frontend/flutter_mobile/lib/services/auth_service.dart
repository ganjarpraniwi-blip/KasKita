import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import 'api_client.dart';

class AuthService {
  final ApiClient _apiClient = ApiClient.instance;

  Future<Map<String, dynamic>> login(
    String email,
    String password, {
    required String role,
  }) async {
    final path = switch (role) {
      'cashier' => 'auth/login',
      'owner' => 'auth/owner/login',
      _ => throw ArgumentError.value(role, 'role', 'Invalid sign-in role.'),
    };

    try {
      final response = await _apiClient.postJson(path, {
        'email': email,
        'password': password,
      }, authenticated: false);
      final data = jsonDecode(response.body) as Map<String, dynamic>;
      if (response.statusCode != 200) {
        return {
          'success': false,
          'message': data['message'] ?? 'Sign-in failed.',
        };
      }

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', data['token'] as String);
      await prefs.setString('user', jsonEncode(data['data']));
      return {
        'success': true,
        'message': data['message'] ?? 'Signed in successfully.',
      };
    } catch (error) {
      return {
        'success': false,
        'message': 'Could not connect to the API: $error',
      };
    }
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    await prefs.remove('user');
  }

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }
}
