import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../theme/theme';
import { Fonts } from '../theme/typography';

type PhoneLoginScreenProps = {
    onSuccess: (user: FirebaseAuthTypes.User) => void;
};

const RESEND_SECONDS = 30;

export const PhoneLoginScreen = ({ onSuccess }: PhoneLoginScreenProps) => {
    const { colors } = useTheme();
    const [phone, setPhone] = useState('');
    const [code, setCode] = useState('');
    const [confirm, setConfirm] = useState<FirebaseAuthTypes.ConfirmationResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [resendIn, setResendIn] = useState(0);
    const timerRef = useRef<number | null>(null);

    const canRequestCode = useMemo(() => phone.trim().length >= 10 && resendIn === 0 && !busy, [phone, resendIn, busy]);
    const canConfirm = useMemo(() => code.trim().length === 6 && !busy && !!confirm, [code, busy, confirm]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startResendTimer = useCallback(() => {
        setResendIn(RESEND_SECONDS);
        timerRef.current && clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
            setResendIn((s) => {
                if (s <= 1) {
                    if (timerRef.current) clearInterval(timerRef.current);
                    return 0;
                }
                return s - 1;
            });
        }, 1000) as unknown as number;
    }, []);

    const requestCode = useCallback(async () => {
        setError(null);
        setBusy(true);

        console.log("phone ; ", phone);

        try {
            if (__DEV__) {
                auth().settings.appVerificationDisabledForTesting = true;
            }
            const normalized = phone.startsWith('+') ? phone : `+${phone}`;
            const confirmation = await auth().signInWithPhoneNumber(normalized, true);
            setConfirm(confirmation);
            startResendTimer();
        } catch (e: unknown) {
            console.log("e : ", e);
            setError('Failed to send code. Please check the number and try again.');
        } finally {
            setBusy(false);
        }
    }, [phone, startResendTimer]);

    const confirmCode = useCallback(async () => {
        if (!confirm) return;
        setError(null);
        setBusy(true);
        try {
            const cred = await confirm.confirm(code);
            if (cred && cred.user) {
                onSuccess(cred.user);
            } else {
                setError('Verification failed. Please try again.');
            }
        } catch (e: unknown) {
            setError('Invalid code. Please try again.');
        } finally {
            setBusy(false);
        }
    }, [confirm, code, onSuccess]);

    const resendCode = useCallback(async () => {
        if (!phone || resendIn !== 0) return;
        await requestCode();
    }, [phone, resendIn, requestCode]);

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
            className="flex-1 px-6 pt-12"
        >
            {/* Header */}
            <View className="gap-2 mb-6">
                <Text 
                    className="text-2xl leading-[30px]" 
                    style={{ color: colors.text, fontFamily: Fonts.Montserrat.ExtraBold }}
                >
                    Sign in to continue
                </Text>
                <Text 
                    className="text-sm leading-5" 
                    style={{ color: colors.textSecondary, fontFamily: Fonts.Montserrat.Medium }}
                >
                    Use your mobile number to access CityOnMob Business
                </Text>
            </View>

            {/* Card */}
            <View 
                className="rounded-2xl p-5"
                style={{ borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}
            >
                {!confirm ? (
                    <>
                        <Text 
                            className="text-sm mb-2" 
                            style={{ color: colors.textSecondary, fontFamily: Fonts.Montserrat.Medium }}
                        >
                            Mobile number
                        </Text>
                        <View 
                            className="flex-row items-center rounded-xl px-3 py-2.5"
                            style={{ 
                                borderWidth: StyleSheet.hairlineWidth, 
                                borderColor: colors.border, 
                                backgroundColor: colors.surface 
                            }}
                        >
                            <Text 
                                className="text-base mr-1.5" 
                                style={{ color: colors.text, fontFamily: Fonts.Montserrat.SemiBold }}
                            >
                                +
                            </Text>
                            <TextInput
                                keyboardType="phone-pad"
                                placeholder="CountryCodePhone e.g. 919876543210"
                                placeholderTextColor={colors.textSecondary}
                                value={phone}
                                onChangeText={setPhone}
                                className="flex-1 text-base py-0.5"
                                style={{ color: colors.text, fontFamily: Fonts.Montserrat.Medium }}
                                accessibilityLabel="Phone number"
                            />
                        </View>
                        {!!error && (
                            <Text 
                                className="mt-3 text-[13px]" 
                                style={{ color: colors.error, fontFamily: Fonts.Montserrat.Medium }}
                            >
                                {error}
                            </Text>
                        )}
                        <TouchableOpacity
                            disabled={!canRequestCode}
                            onPress={requestCode}
                            className="mt-4 rounded-xl py-3 items-center"
                            style={{ 
                                backgroundColor: canRequestCode ? colors.primary : colors.border, 
                                opacity: busy ? 0.7 : 1 
                            }}
                            accessibilityRole="button"
                        >
                            <Text 
                                className="text-base" 
                                style={{ color: colors.white, fontFamily: Fonts.Montserrat.SemiBold }}
                            >
                                {busy ? 'Sending…' : 'Send code'}
                            </Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <Text 
                            className="text-sm mb-2" 
                            style={{ color: colors.textSecondary, fontFamily: Fonts.Montserrat.Medium }}
                        >
                            Enter 6-digit code
                        </Text>
                        <View className="flex-row justify-between mt-2">
                            {Array.from({ length: 6 }).map((_, idx) => {
                                const char = code[idx] ?? '';
                                return (
                                    <View 
                                        key={idx} 
                                        className="w-[46px] h-14 rounded-lg items-center justify-center"
                                        style={{ 
                                            borderWidth: StyleSheet.hairlineWidth, 
                                            borderColor: colors.border, 
                                            backgroundColor: colors.surface 
                                        }}
                                    >
                                        <Text 
                                            className="text-xl" 
                                            style={{ color: colors.text, fontFamily: Fonts.Montserrat.ExtraBold }}
                                        >
                                            {char}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                        <TextInput
                            value={code}
                            onChangeText={(t) => setCode(t.replace(/[^0-9]/g, '').slice(0, 6))}
                            keyboardType="number-pad"
                            className="h-0 w-0 opacity-0"
                            autoFocus
                            accessible={false}
                        />
                        {!!error && (
                            <Text 
                                className="mt-3 text-[13px]" 
                                style={{ color: colors.error, fontFamily: Fonts.Montserrat.Medium }}
                            >
                                {error}
                            </Text>
                        )}
                        <TouchableOpacity
                            disabled={!canConfirm}
                            onPress={confirmCode}
                            className="mt-4 rounded-xl py-3 items-center"
                            style={{ 
                                backgroundColor: canConfirm ? colors.primary : colors.border, 
                                opacity: busy ? 0.7 : 1 
                            }}
                            accessibilityRole="button"
                        >
                            <Text 
                                className="text-base" 
                                style={{ color: colors.white, fontFamily: Fonts.Montserrat.SemiBold }}
                            >
                                {busy ? 'Verifying…' : 'Verify'}
                            </Text>
                        </TouchableOpacity>
                        <View className="flex-row items-center justify-between mt-3">
                            <Text 
                                className="text-[13px]" 
                                style={{ color: colors.textSecondary, fontFamily: Fonts.Montserrat.Medium }}
                            >
                                Didn't get the code? {resendIn > 0 ? `Resend in ${resendIn}s` : ''}
                            </Text>
                            <TouchableOpacity disabled={resendIn > 0 || busy} onPress={resendCode}>
                                <Text
                                    className="text-sm"
                                    style={{
                                        color: resendIn > 0 || busy ? colors.textSecondary : colors.primary,
                                        fontFamily: Fonts.Montserrat.SemiBold,
                                    }}
                                >
                                    Resend
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </View>
        </KeyboardAvoidingView>
    );
};

export default PhoneLoginScreen;