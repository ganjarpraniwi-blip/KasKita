import 'dart:convert';

import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/user_model.dart';
import '../services/auth_service.dart';

class AuthController extends ChangeNotifier {
  final AuthService _authService = AuthService();

  UserModel? _currentUser;
  bool _isLoading = false;

  UserModel? get currentUser => _currentUser;
  bool get isLoading => _isLoading;

  Future<void> checkLoginStatus() async {
    final prefs = await SharedPreferences.getInstance();
    final userStr = prefs.getString('user');
    if (userStr != null) {
      _currentUser = UserModel.fromJson(
        jsonDecode(userStr) as Map<String, dynamic>,
      );
      notifyListeners();
    }
  }

  Future<bool> login(
    String email,
    String password,
    Function(String) onError, {
    bool ownerOnly = false,
  }) async {
    _isLoading = true;
    notifyListeners();

    late final Map<String, dynamic> result;
    try {
      result = await _authService.login(email, password, ownerOnly: ownerOnly);
    } finally {
      _isLoading = false;
      notifyListeners();
    }

    if (result['success'] == true) {
      final prefs = await SharedPreferences.getInstance();
      final userStr = prefs.getString('user');
      if (userStr != null) {
        _currentUser = UserModel.fromJson(
          jsonDecode(userStr) as Map<String, dynamic>,
        );
        notifyListeners();
      }
      return true;
    }
    onError(result['message']?.toString() ?? 'Login gagal.');
    return false;
  }

  Future<bool> register(
    String name,
    String email,
    String password,
    Function(String, bool) onFinished,
  ) async {
    _isLoading = true;
    notifyListeners();

    late final Map<String, dynamic> result;
    try {
      result = await _authService.register(name, email, password);
    } finally {
      _isLoading = false;
      notifyListeners();
    }

    onFinished(
      result['message']?.toString() ?? 'Registrasi gagal.',
      result['success'] == true,
    );
    return result['success'] == true;
  }

  Future<bool> registerOwner(
    String name,
    String email,
    String password,
    Function(String, bool) onFinished,
  ) async {
    _isLoading = true;
    notifyListeners();
    late final Map<String, dynamic> result;
    try {
      result = await _authService.registerOwner(name, email, password);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
    onFinished(
      result['message']?.toString() ?? 'Pendaftaran owner gagal.',
      result['success'] == true,
    );
    return result['success'] == true;
  }

  Future<void> logout() async {
    await _authService.logout();
    _currentUser = null;
    notifyListeners();
  }
}
