import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Colors } from '../theme/colors';
import { TransactionType, TransactionLabels, PaymentStatus, PaymentStatusLabels } from '../models/Transaction';
import { StorageService } from '../services/StorageService';
import { formatCurrency, formatPhoneNumber } from '../utils/formatters';

const AddTransactionScreen = ({ navigation }) => {
  const [type, setType] = useState(TransactionType.PULSA);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [productName, setProductName] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [profit, setProfit] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState(PaymentStatus.LUNAS);
  const [customerName, setCustomerName] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const transactionTypes = [
    { type: TransactionType.PULSA, label: 'Pulsa', icon: 'cellphone', color: Colors.pulsa },
    { type: TransactionType.DATA, label: 'Data', icon: 'wifi', color: Colors.data },
    { type: TransactionType.TOKEN, label: 'Token PLN', icon: 'lightning-bolt', color: Colors.token },
    { type: TransactionType.EWALLET, label: 'E-Wallet', icon: 'wallet', color: Colors.ewallet },
    { type: TransactionType.OTHER, label: 'Lainnya', icon: 'cash-multiple', color: Colors.other },
  ];

  // Auto-calculate profit
  useEffect(() => {
    if (sellingPrice && costPrice) {
      const profitValue = parseFloat(sellingPrice) - parseFloat(costPrice);
      setProfit(profitValue);
    } else {
      setProfit(0);
    }
  }, [sellingPrice, costPrice]);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!productName.trim()) {
      Alert.alert('Error', 'Mohon masukkan nama produk');
      return;
    }

    if (!sellingPrice || parseFloat(sellingPrice) <= 0) {
      Alert.alert('Error', 'Mohon masukkan harga jual yang valid');
      return;
    }

    if (!costPrice || parseFloat(costPrice) < 0) {
      Alert.alert('Error', 'Mohon masukkan harga modal yang valid');
      return;
    }

    // Validation for debt transactions
    if (paymentStatus === PaymentStatus.HUTANG) {
      if (!customerName.trim()) {
        Alert.alert('Error', 'Mohon masukkan nama pelanggan untuk transaksi hutang');
        return;
      }

      if (!phoneNumber.trim()) {
        Alert.alert('Error', 'Mohon masukkan nomor HP untuk transaksi hutang');
        return;
      }
    }

    try {
      setLoading(true);
      
      // Calculate initial values
      const sellingPriceValue = parseFloat(sellingPrice);
      const costPriceValue = parseFloat(costPrice);
      const profitValue = sellingPriceValue - costPriceValue;
      
      const transaction = {
        type,
        phoneNumber: phoneNumber.trim(),
        productName: productName.trim(),
        sellingPrice: sellingPriceValue,
        costPrice: costPriceValue,
        profit: profitValue,
        paymentStatus,
        customerName: customerName.trim(),
        paidAmount: paymentStatus === PaymentStatus.LUNAS ? sellingPriceValue : 0,
        remainingDebt: paymentStatus === PaymentStatus.HUTANG ? sellingPriceValue : 0,
        date: date.toISOString(),
      };

      await StorageService.saveTransaction(transaction);
      Alert.alert(
        'Berhasil',
        'Transaksi berhasil disimpan',
        [
          {
            text: 'OK',
            onPress: () => {
              resetForm();
              navigation.navigate('Dashboard');
            },
          },
          {
            text: 'Tambah Lagi',
            onPress: resetForm,
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan transaksi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setType(TransactionType.PULSA);
    setPhoneNumber('');
    setProductName('');
    setSellingPrice('');
    setCostPrice('');
    setProfit(0);
    setPaymentStatus(PaymentStatus.LUNAS);
    setCustomerName('');
    setDate(new Date());
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Transaction Type Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tipe Transaksi</Text>
            <View style={styles.typeGrid}>
              {transactionTypes.map((item) => (
                <TouchableOpacity
                  key={item.type}
                  style={[
                    styles.typeCard,
                    type === item.type && { backgroundColor: item.color + '20', borderColor: item.color },
                  ]}
                  onPress={() => setType(item.type)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.typeIcon, { backgroundColor: item.color + '20' }]}>
                    <Icon name={item.icon} size={28} color={item.color} />
                  </View>
                  <Text style={[styles.typeLabel, type === item.type && { color: item.color }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Product Name Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Nama Produk *</Text>
            <View style={styles.inputContainer}>
              <Icon name="package-variant" size={24} color={Colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Contoh: Token Listrik 20K"
                placeholderTextColor={Colors.light.textSecondary}
                value={productName}
                onChangeText={setProductName}
              />
            </View>
          </View>

          {/* Selling Price Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Harga Jual *</Text>
            <View style={styles.inputContainer}>
              <Icon name="cash" size={24} color={Colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan harga jual"
                placeholderTextColor={Colors.light.textSecondary}
                value={sellingPrice}
                onChangeText={setSellingPrice}
                keyboardType="numeric"
              />
              {sellingPrice && (
                <Text style={styles.formattedAmount}>{formatCurrency(sellingPrice)}</Text>
              )}
            </View>
          </View>

          {/* Cost Price Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Harga Modal *</Text>
            <View style={styles.inputContainer}>
              <Icon name="cash-minus" size={24} color={Colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan harga modal"
                placeholderTextColor={Colors.light.textSecondary}
                value={costPrice}
                onChangeText={setCostPrice}
                keyboardType="numeric"
              />
              {costPrice && (
                <Text style={styles.formattedAmount}>{formatCurrency(costPrice)}</Text>
              )}
            </View>
          </View>

          {/* Profit Display */}
          {sellingPrice && costPrice && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Keuntungan</Text>
              <View style={[
                styles.profitCard,
                profit >= 0 ? styles.profitCardPositive : styles.profitCardNegative
              ]}>
                <Icon 
                  name={profit >= 0 ? "trending-up" : "trending-down"} 
                  size={32} 
                  color={profit >= 0 ? "#4CAF50" : "#F44336"} 
                />
                <Text style={[
                  styles.profitAmount,
                  profit >= 0 ? styles.profitTextPositive : styles.profitTextNegative
                ]}>
                  {formatCurrency(profit)}
                </Text>
              </View>
            </View>
          )}

          {/* Payment Status Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Status Pembayaran</Text>
            <View style={styles.paymentStatusContainer}>
              <TouchableOpacity
                style={[
                  styles.paymentStatusButton,
                  paymentStatus === PaymentStatus.LUNAS && styles.paymentStatusButtonActive
                ]}
                onPress={() => setPaymentStatus(PaymentStatus.LUNAS)}
                activeOpacity={0.7}
              >
                <Icon 
                  name="check-circle" 
                  size={24} 
                  color={paymentStatus === PaymentStatus.LUNAS ? Colors.success : Colors.light.textSecondary} 
                />
                <Text style={[
                  styles.paymentStatusText,
                  paymentStatus === PaymentStatus.LUNAS && styles.paymentStatusTextActive
                ]}>
                  Lunas
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.paymentStatusButton,
                  paymentStatus === PaymentStatus.HUTANG && styles.paymentStatusButtonActiveHutang
                ]}
                onPress={() => setPaymentStatus(PaymentStatus.HUTANG)}
                activeOpacity={0.7}
              >
                <Icon 
                  name="clock-alert" 
                  size={24} 
                  color={paymentStatus === PaymentStatus.HUTANG ? Colors.warning : Colors.light.textSecondary} 
                />
                <Text style={[
                  styles.paymentStatusText,
                  paymentStatus === PaymentStatus.HUTANG && styles.paymentStatusTextActiveHutang
                ]}>
                  Hutang
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Customer Name Input - Required if Hutang */}
          {paymentStatus === PaymentStatus.HUTANG && (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Nama Pelanggan *</Text>
                <View style={styles.inputContainer}>
                  <Icon name="account" size={24} color={Colors.primary} />
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan nama pelanggan"
                    placeholderTextColor={Colors.light.textSecondary}
                    value={customerName}
                    onChangeText={setCustomerName}
                  />
                </View>
              </View>

              {/* Phone Number Input - Required if Hutang */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Nomor HP *</Text>
                <View style={styles.inputContainer}>
                  <Icon name="cellphone" size={24} color={Colors.primary} />
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan nomor HP"
                    placeholderTextColor={Colors.light.textSecondary}
                    value={formatPhoneNumber(phoneNumber)}
                    onChangeText={(text) => setPhoneNumber(text.replace(/\D/g, ''))}
                    keyboardType="phone-pad"
                    maxLength={14}
                  />
                </View>
              </View>
            </>
          )}

          {/* Optional Phone Number Input - For Lunas status */}
          {paymentStatus === PaymentStatus.LUNAS && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Nomor HP (Opsional)</Text>
              <View style={styles.inputContainer}>
                <Icon name="cellphone" size={24} color={Colors.primary} />
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nomor HP"
                  placeholderTextColor={Colors.light.textSecondary}
                  value={formatPhoneNumber(phoneNumber)}
                  onChangeText={(text) => setPhoneNumber(text.replace(/\D/g, ''))}
                  keyboardType="phone-pad"
                  maxLength={14}
                />
              </View>
            </View>
          )}

          {/* Date Picker */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tanggal & Waktu</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Icon name="calendar" size={24} color={Colors.primary} />
              <View style={styles.dateTextContainer}>
                <Text style={styles.dateLabel}>
                  {date.toLocaleDateString('id-ID', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>
                <Text style={styles.timeLabel}>
                  {date.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <Icon name="chevron-right" size={24} color={Colors.light.textSecondary} />
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="datetime"
                onChange={handleDateChange}
                minimumDate={new Date(2020, 0, 1)}
                maximumDate={new Date()}
                is24Hour={true}
              />
            )}
          </View>

          {/* Summary */}
          <View style={styles.summarySection}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Transaksi</Text>
              <Text style={styles.summaryAmount}>
                {sellingPrice ? formatCurrency(sellingPrice) : formatCurrency(0)}
              </Text>
              <Text style={styles.summaryType}>
                {TransactionLabels[type]} {paymentStatus === PaymentStatus.HUTANG && `(Hutang)`}
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <Text style={styles.submitButtonText}>Menyimpan...</Text>
            ) : (
              <>
                <Icon name="check-circle" size={24} color="#fff" />
                <Text style={styles.submitButtonText}>Simpan Transaksi</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 30,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 12,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  typeCard: {
    width: '48%',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  typeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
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
  profitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  profitCardPositive: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  profitCardNegative: {
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  profitAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    marginLeft: 16,
  },
  profitTextPositive: {
    color: '#4CAF50',
  },
  profitTextNegative: {
    color: '#F44336',
  },
  paymentStatusContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentStatusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  paymentStatusButtonActive: {
    backgroundColor: Colors.success + '20',
    borderColor: Colors.success,
  },
  paymentStatusButtonActiveHutang: {
    backgroundColor: Colors.warning + '20',
    borderColor: Colors.warning,
  },
  paymentStatusText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginLeft: 8,
  },
  paymentStatusTextActive: {
    color: Colors.success,
  },
  paymentStatusTextActiveHutang: {
    color: Colors.warning,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  timeLabel: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  summarySection: {
    marginBottom: 24,
  },
  summaryCard: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  summaryType: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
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

export default AddTransactionScreen;
