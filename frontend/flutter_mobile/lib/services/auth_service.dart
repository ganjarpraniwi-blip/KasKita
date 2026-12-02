import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import 'api_client.dart';

class AuthService {
  final ApiClient _apiClient = ApiClient.instance;

  Future<Map<String, dynamic>> login(
    String email,
    String password, {
    bool ownerOnly = false,
  }) async {
    try {
      final response = await _apiClient.postJson(
        ownerOnly ? 'auth/owner/login' : 'auth/login',
        {'email': email, 'password': password},
        authenticated: false,
      );
      final data = jsonDecode(response.body) as Map<String, dynamic>;
      if (response.statusCode != 200) {
        return {'success': false, 'message': data['message'] ?? 'Login gagal.'};
      }

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', data['token'] as String);
      await prefs.setString('user', jsonEncode(data['data']));
      return {'success': true, 'message': data['message'] ?? 'Login berhasil'};
    } catch (error) {
      return {'success': false, 'message': 'Koneksi API gagal: $error'};
    }
  }

  Future<Map<String, dynamic>> register(
    String name,
    String email,
    String password,
  ) async {
    try {
      final response = await _apiClient.postJson('auth/register', {
        'name': name,
        'email': email,
        'password': password,
      }, authenticated: false);
      final data = jsonDecode(response.body) as Map<String, dynamic>;
      return {
        'success': response.statusCode == 201 || response.statusCode == 200,
        'message': data['message'] ?? 'Registrasi gagal.',
      };
    } catch (error) {
      return {'success': false, 'message': 'Koneksi API gagal: $error'};
    }
  }

  Future<Map<String, dynamic>> registerOwner(
    String name,
    String email,
    String password,
  ) async {
    try {
      final response = await _apiClient.postJson('auth/owner/register', {
        'name': name,
        'email': email,
        'password': password,
      }, authenticated: false);
      final data = jsonDecode(response.body) as Map<String, dynamic>;
      return {
        'success': response.statusCode == 201,
        'message': data['message'] ?? 'Gagal membuat akun owner.',
      };
    } catch (error) {
      return {'success': false, 'message': 'Koneksi API gagal: $error'};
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
