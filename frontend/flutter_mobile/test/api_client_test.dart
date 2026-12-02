import 'package:flutter/foundation.dart';
import 'package:flutter_mobile/services/api_client.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  group('ApiClient.resolveBaseUri', () {
    test('uses the Android emulator host by default', () {
      final uri = ApiClient.resolveBaseUri(
        override: '',
        isWeb: false,
        platform: TargetPlatform.android,
      );

      expect(uri.toString(), 'http://10.0.2.2:5000/api/');
    });

    test('uses the browser host for web development', () {
      final uri = ApiClient.resolveBaseUri(
        override: '',
        isWeb: true,
        browserUri: Uri.parse('http://localhost:8080/'),
      );

      expect(uri.toString(), 'http://localhost:5000/api/');
    });

    test('preserves an explicitly configured API URL', () {
      final uri = ApiClient.resolveBaseUri(
        override: 'http://192.168.1.25:5000/api',
        isWeb: false,
        platform: TargetPlatform.android,
      );

      expect(uri.toString(), 'http://192.168.1.25:5000/api/');
    });
  });

  test('uses the saved API URL for requests across platforms', () async {
    SharedPreferences.setMockInitialValues({
      'api_base_url': 'https://api.example.com',
    });
    final client = ApiClient(
      client: MockClient((request) async {
        expect(
          request.url.toString(),
          'https://api.example.com/api/categories/types',
        );
        return http.Response('{}', 200);
      }),
    );

    final response = await client.get('categories/types');

    expect(response.statusCode, 200);
  });

  test('rejects non-http API URLs', () async {
    SharedPreferences.setMockInitialValues({});

    await expectLater(
      ApiClient.saveBaseUrl('ftp://api.example.com'),
      throwsFormatException,
    );
  });
}
