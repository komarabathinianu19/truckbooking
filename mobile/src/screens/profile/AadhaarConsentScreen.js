
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

import PrimaryButton from '../../components/common/PrimaryButton';
import VerificationProgress from '../../components/profile/VerificationProgress';

import {
  saveVerificationConsent
} from '../../services/verificationService';

const SECTIONS = [
  'consentWhy',
  'consentData',
  'consentUse'
];

export default function AadhaarConsentScreen({ navigation }) {

  const { t, err } = useLanguage();
  const { user } = useAuth();

  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.profileVerificationStatus === 'VERIFIED') {
      navigation.goBack();
    }
  }, [user, navigation]);

  const next = async () => {

    if (busy) return;

    if (!ok) {
      setError(err('CONSENT_REQUIRED'));
      return;
    }

    setBusy(true);
    setError('');

    try {

      const response = await saveVerificationConsent({
        accepted: true
      });

      if (response.success) {
        navigation.navigate('AadhaarEntry');
      } else {
        setError(err(response.code, response.message));
      }

    } catch (e) {

      setError(
        err(
          'SERVICE_FAILURE',
          'Unable to continue verification. Please try again.'
        )
      );

    } finally {
      setBusy(false);
    }

  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.bg
      }}
      edges={['bottom']}
    >

      <ScrollView contentContainerStyle={{ padding: 20 }}>

        <VerificationProgress step={1} />

        <View
          style={{
            backgroundColor: '#fff',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 18
          }}
        >

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center'
            }}
          >

            <View
              style={{
                backgroundColor: colors.navy,
                borderRadius: 12,
                padding: 10
              }}
            >
              <Ionicons
                name="shield-checkmark"
                size={24}
                color={colors.gold}
              />
            </View>

            <Text
              style={{
                flex: 1,
                marginLeft: 12,
                fontSize: 20,
                fontWeight: '800',
                color: colors.navy
              }}
            >
              {t('aadhaar.consentTitle')}
            </Text>

          </View>

          {SECTIONS.map(k => (
            <View key={k} style={{ marginTop: 16 }}>

              <Text
                style={{
                  fontWeight: '700',
                  color: colors.navy
                }}
              >
                {t('aadhaar.' + k + 'Title')}
              </Text>

              <Text
                style={{
                  color: colors.muted,
                  marginTop: 4
                }}
              >
                {t('aadhaar.' + k)}
              </Text>

            </View>
          ))}

          {/* Demo verification notice */}

          <View
            style={{
              flexDirection: 'row',
              marginTop: 16,
              padding: 12,
              borderRadius: 12,
              backgroundColor: 'rgba(215,172,84,.18)'
            }}
          >

            <Ionicons
              name="flask"
              size={18}
              color={colors.navy}
              style={{ marginTop: 2 }}
            />

            <View style={{ flex: 1, marginLeft: 10 }}>

              <Text
                style={{
                  fontWeight: '700',
                  color: colors.navy
                }}
              >
                {t('aadhaar.consentDemoTitle')}
              </Text>

              <Text
                style={{
                  color: colors.navy,
                  marginTop: 2
                }}
              >
                {t('aadhaar.consentDemo')}
              </Text>

            </View>

          </View>

          {/* Mandatory consent checkbox */}

          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{
              checked: ok,
              disabled: busy
            }}
            disabled={busy}
            onPress={() => {
              setOk(o => !o);
              setError('');
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              marginTop: 18
            }}
          >

            <Ionicons
              name={ok ? 'checkbox' : 'square-outline'}
              size={26}
              color={ok ? colors.navy : colors.muted}
            />

            <Text
              style={{
                flex: 1,
                marginLeft: 10,
                color: colors.text
              }}
            >
              {t('aadhaar.consentCheckbox')}
            </Text>

          </Pressable>

          {!!error && (
            <Text
              accessibilityRole="alert"
              style={{
                color: colors.error,
                marginTop: 12
              }}
            >
              {error}
            </Text>
          )}

          <View style={{ marginTop: 18 }}>

            <PrimaryButton
              title={
                busy
                  ? t('common.loading')
                  : t('common.continue')
              }
              onPress={next}
              disabled={!ok || busy}
              loading={busy}
            />

          </View>

          <PrimaryButton
            onPress={() => navigation.goBack()}
            tone="secondary"
            disabled={busy}
            title={t('aadhaar.cancelVerification')}
            style={{ marginTop: 12 }}
          />

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}
