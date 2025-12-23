import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Colors } from '../theme/colors';
import { PaymentStatus } from '../models/Transaction';
import { StorageService } from '../services/StorageService';
import { formatCurrency } from '../utils/formatters';

const PaymentRecordScreen = ({ route, navigation }) => {
  const { transaction, customer } = route.params;
  const [paymentAmount, setPaymentAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [remainingDebt, setRemainingDebt] = useState(transaction.remainingDebt);
  const [paidAmount, setPaidAmount] = useState(transaction.paidAmount);

  useEffect(() => {
    if (paymentAmount) {
      const newPaid = paidAmount + parseFloat(paymentAmount);
      const newRemaining = transaction.sellingPrice - newPaid;
      setRemainingDebt(newRemaining > 0 ? newRemaining : 0);
    } else {
      setRemainingDebt(transaction.remainingDebt);
    }
  }, [paymentAmount]);

  const handleSubmit = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      Alert.alert('Error', 'Mohon masukkan jumlah pembayaran yang valid');
      return;
    }

    const paymentValue = parseFloat(paymentAmount);
    
    if (paymentValue > transaction.remainingDebt) {
      Alert.alert(
        'Konfirmasi',
        `Pembayaran melebihi sisa hutang (${formatCurrency(transaction.remainingDebt)}). Apakah Anda ingin melunas?`,
        [
          {
            text: 'Batal',
            style: 'cancel',
          },
          {
            text: 'Lunasi',
            onPress: () => processPayment(transaction.remainingDebt),
          },
        ]
      );
      return;
    }

    processPayment(paymentValue);
  };

  const processPayment = async (amount) => {
    try {
      setLoading(true);
      
      const newPaidAmount = transaction.paidAmount + amount;
      const newRemainingDebt = transaction.sellingPrice - newPaidAmount;
      const isFullyPaid = newRemainingDebt <= 0;
      
      const updatedTransaction = {
        paidAmount: newPaidAmount,
        remainingDebt: isFullyPaid ? 0 : newRemainingDebt,
        paymentStatus: isFullyPaid ? PaymentStatus.LUNAS : PaymentStatus.HUTANG,
      };

      await StorageService.updateTransaction(transaction.id, updatedTransaction);
      
      Alert.alert(
        'Berhasil',
        isFullyPaid ? 'Hutang telah lunas!' : 'Pembayaran berhasil dicatat',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Gagal mencatat pembayaran');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayFull = () => {
    processPayment(transaction.remainingDebt);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.content}>
          {/* Transaction Summary */}
          <View style={styles.summaryCard}>
            <View style={styles.header}>
              <Icon name="receipt" size={32} color={Colors.primary} />
              <Text style={styles.headerTitle}>Catat Pembayaran</Text>
            </View>

            <View style={styles.transactionInfo}>
              <Text style={styles.productName}>{transaction.productName}</Text>
              <Text style={styles.customerName}>Pelanggan: {customer.name}</Text>
              <Text style={styles.customerPhone}>{customer.phoneNumber}</Text>
            </View>

            <View style={styles.amountDetails}>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Harga Jual</Text>
                <Text style={styles.amountValue}>{transaction.formattedSellingPrice}</Text>
              </View>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Sudah Bayar</Text>
                <Text style={[styles.amountValue, { color: '#4CAF50' }]}>
                  {transaction.formattedPaidAmount}
                </Text>
              </View>
              <View style={styles.amountRow}>
                <Text style={[styles.amountLabel, styles.boldLabel]}>Sisa Hutang</Text>
                <Text style={[styles.amountValue, styles.boldValue]}>
                  {formatCurrency(transaction.remainingDebt)}
                </Text>
              </View>
            </View>
          </View>

          {/* Payment Form */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Jumlah Pembayaran</Text>
            
            <View style={styles.inputContainer}>
              <Icon name="cash" size={24} color={Colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan jumlah bayar"
                placeholderTextColor={Colors.light.textSecondary}
                value={paymentAmount}
                onChangeText={setPaymentAmount}
                keyboardType="numeric"
                autoFocus
              />
              {paymentAmount && (
                <Text style={styles.formattedAmount}>{formatCurrency(paymentAmount)}</Text>
              )}
            </View>

            {/* Payment Preview */}
            {paymentAmount && (
              <View style={styles.previewContainer}>
                <Text style={styles.previewTitle}>Preview Pembayaran</Text>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>Total Dibayar</Text>
                  <Text style={styles.previewValue}>
                    {formatCurrency(paidAmount + parseFloat(paymentAmount))}
                  </Text>
                </View>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>Sisa Hutang</Text>
                  <Text style={[
                    styles.previewValue,
                    remainingDebt === 0 && styles.paidOffValue
                  ]}>
                    {remainingDebt === 0 ? 'LUNAS' : formatCurrency(remainingDebt)}
                  </Text>
                </View>
              </View>
            )}

            {/* Notes */}
            <Text style={styles.formTitle}>Catatan (Opsional)</Text>
            <View style={styles.notesContainer}>
              <TextInput
                style={styles.notesInput}
                placeholder="Tambahkan catatan pembayaran..."
                placeholderTextColor={Colors.light.textSecondary}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.payFullButton}
              onPress={handlePayFull}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Icon name="check-all" size={24} color="#fff" />
              <Text style={styles.payFullButtonText}>Lunasi Semua ({formatCurrency(transaction.remainingDebt)})</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submitButton, (!paymentAmount || loading) && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={!paymentAmount || loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <Text style={styles.submitButtonText}>Memproses...</Text>
              ) : (
                <>
                  <Icon name="check-circle" size={24} color="#fff" />
                  <Text style={styles.submitButtonText}>Simpan Pembayaran</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  summaryCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginLeft: 12,
  },
  transactionInfo: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  customerName: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  amountDetails: {
    gap: 8,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
  },
  boldLabel: {
    fontWeight: 'bold',
    color: Colors.light.text,
  },
  boldValue: {
    fontWeight: 'bold',
    fontSize: 18,
    color: Colors.primary,
  },
  formCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: Colors.light.text,
  },
  formattedAmount: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  previewContainer: {
    backgroundColor: Colors.primary + '10',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 12,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewLabel: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  previewValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
  paidOffValue: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  notesContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  notesInput: {
    fontSize: 16,
    color: Colors.light.text,
    minHeight: 80,
  },
  buttonContainer: {
    gap: 12,
  },
  payFullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  payFullButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.success,
    borderRadius: 16,
    paddingVertical: 18,
    gap: 8,
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PaymentRecordScreen;
