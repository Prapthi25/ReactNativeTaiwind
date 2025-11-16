import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { useTheme } from '../theme/theme';
import { Fonts } from '../theme/typography';
import PhoneInput from "react-native-phone-number-input";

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
        }, 1000);
    }, []);

    const requestCode = useCallback(async () => {
        setError(null);
        setBusy(true);

        console.log("phone ; ", phone);

        try {
            // In development, you can disable app verification and use Firebase test numbers.
            // This bypasses Play Integrity/reCAPTCHA checks for local testing only.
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
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.container]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>Sign in to continue</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Use your mobile number to access CityOnMob Business
                </Text>
            </View>

            <View style={styles.card}>
                {!confirm ? (
                    <>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>Mobile number</Text>
                        <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                            <Text style={[styles.dialCode, { color: colors.text }]}>+</Text>
                            <TextInput
                                keyboardType="phone-pad"
                                placeholder="CountryCodePhone e.g. 919876543210"
                                placeholderTextColor={colors.textSecondary}
                                value={phone}
                                onChangeText={setPhone}
                                style={[styles.input, { color: colors.text }]}
                                accessibilityLabel="Phone number"
                            />
                        </View>
                        {!!error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
                        <TouchableOpacity
                            disabled={!canRequestCode}
                            onPress={requestCode}
                            style={[
                                styles.primaryBtn,
                                { backgroundColor: canRequestCode ? colors.primary : colors.border, opacity: busy ? 0.7 : 1 },
                            ]}
                            accessibilityRole="button"
                        >
                            <Text style={[styles.primaryBtnText, { color: colors.white }]}>{busy ? 'Sending…' : 'Send code'}</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>Enter 6-digit code</Text>
                        <View style={styles.otpRow}>
                            {Array.from({ length: 6 }).map((_, idx) => {
                                const char = code[idx] ?? '';
                                return (
                                    <View key={idx} style={[styles.otpBox, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                                        <Text style={[styles.otpChar, { color: colors.text }]}>{char}</Text>
                                    </View>
                                );
                            })}
                        </View>
                        <TextInput
                            value={code}
                            onChangeText={(t) => setCode(t.replace(/[^0-9]/g, '').slice(0, 6))}
                            keyboardType="number-pad"
                            style={styles.hiddenInput}
                            autoFocus
                            accessible={false}
                        />
                        {!!error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
                        <TouchableOpacity
                            disabled={!canConfirm}
                            onPress={confirmCode}
                            style={[
                                styles.primaryBtn,
                                { backgroundColor: canConfirm ? colors.primary : colors.border, opacity: busy ? 0.7 : 1 },
                            ]}
                            accessibilityRole="button"
                        >
                            <Text style={[styles.primaryBtnText, { color: colors.white }]}>{busy ? 'Verifying…' : 'Verify'}</Text>
                        </TouchableOpacity>
                        <View style={styles.resendRow}>
                            <Text style={[styles.resendText, { color: colors.textSecondary }]}>
                                Didn’t get the code? {resendIn > 0 ? `Resend in ${resendIn}s` : ''}
                            </Text>
                            <TouchableOpacity disabled={resendIn > 0 || busy} onPress={resendCode}>
                                <Text
                                    style={[
                                        styles.resendLink,
                                        { color: resendIn > 0 || busy ? colors.textSecondary : colors.primary },
                                    ]}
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 48,
    },
    header: {
        gap: 8,
        marginBottom: 24,
    },
    title: {
        fontFamily: Fonts.Montserrat.ExtraBold,
        fontSize: 24,
        lineHeight: 30,
    },
    subtitle: {
        fontFamily: Fonts.Montserrat.Medium,
        fontSize: 14,
        lineHeight: 20,
    },
    card: {
        borderRadius: 16,
        padding: 20,
        borderWidth: StyleSheet.hairlineWidth,
    },
    label: {
        fontFamily: Fonts.Montserrat.Medium,
        fontSize: 14,
        marginBottom: 8,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: StyleSheet.hairlineWidth,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    dialCode: {
        fontFamily: Fonts.Montserrat.SemiBold,
        fontSize: 16,
        marginRight: 6,
    },
    input: {
        flex: 1,
        fontFamily: Fonts.Montserrat.Medium,
        fontSize: 16,
        paddingVertical: 2,
    },
    primaryBtn: {
        marginTop: 16,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    primaryBtnText: {
        fontFamily: Fonts.Montserrat.SemiBold,
        fontSize: 16,
    },
    error: {
        marginTop: 12,
        fontFamily: Fonts.Montserrat.Medium,
        fontSize: 13,
    },
    otpRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    otpBox: {
        width: 46,
        height: 56,
        borderRadius: 10,
        borderWidth: StyleSheet.hairlineWidth,
        alignItems: 'center',
        justifyContent: 'center',
    },
    otpChar: {
        fontFamily: Fonts.Montserrat.ExtraBold,
        fontSize: 20,
    },
    hiddenInput: {
        height: 0,
        width: 0,
        opacity: 0,
    },
    resendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 12,
    },
    resendText: {
        fontFamily: Fonts.Montserrat.Medium,
        fontSize: 13,
    },
    resendLink: {
        fontFamily: Fonts.Montserrat.SemiBold,
        fontSize: 14,
    },
});

export default PhoneLoginScreen;


