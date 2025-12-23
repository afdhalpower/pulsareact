import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Colors } from '../theme/colors';
import { Transaction, PaymentStatus } from '../models/Transaction';
import { StorageService } from '../services/StorageService';
import { formatCurrency } from '../utils/formatters';

const CustomerDetailScreen = ({ route, navigation }) => {
  const { customer } = route.params;
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalDebt, setTotalDebt] = useState(0);

  const loadTransactions = async () => {
    try {
      const allTransactions = await StorageService.getTransactions();
      const customerTransactions = allTransactions
        .filter(t => customer.transactions?.includes(t.id))
        .filter(t => t.paymentStatus === PaymentStatus.HUTANG)
        .map(t => Transaction.fromJSON(t));
      
      setTransactions(customerTransactions);
      
      const debt = customerTransactions.reduce((sum, t) => sum + t.remainingDebt, 0);
      setTotalDebt(debt);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadTransactions();
    });

    return unsubscribe;
  }, [navigation, customer]);

  const handlePay = (transaction) => {
    navigation.navigate('PaymentRecord', { transaction, customer });
  };

  const getDebtColor = (remainingDebt) => {
    if (remainingDebt <= 0) return '#4CAF50';
    if (remainingDebt < 50000) return '#FFC107';
    if (remainingDebt <= 100000) return '#FF9800';
    return '#F44336';
  };

  const renderTransaction = (transaction) => (
    <View key={transaction.id} style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        <View style={styles.transactionInfo}>
          <Text style={styles.productName}>{transaction.productName}</Text>
          <Text style={styles.transactionDate}>
            {transaction.formattedDate} • {transaction.formattedTime}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.payButton,
            { backgroundColor: getDebtColor(transaction.remainingDebt) }
          ]}
          onPress={() => handlePay(transaction)}
          activeOpacity={0.7}
        >
          <Icon name="cash" size={20} color="#fff" />
          <Text style={styles.payButtonText}>Bayar</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.transactionDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Harga Jual</Text>
          <Text style={styles.detailValue}>{transaction.formattedSellingPrice}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Sudah Bayar</Text>
          <Text style={[styles.detailValue, { color: '#4CAF50' }]}>
            {transaction.formattedPaidAmount}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { fontWeight: 'bold' }]}>Sisa Hutang</Text>
          <Text style={[
            styles.detailValue,
            styles.debtValue,
            { color: getDebtColor(transaction.remainingDebt) }
          ]}>
            {transaction.formattedRemainingDebt}
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Customer Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={styles.avatarContainer}>
              <Icon name="account" size={48} color={Colors.primary} />
            </View>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{customer.name}</Text>
              <Text style={styles.customerPhone}>{customer.phoneNumber}</Text>
            </View>
          </View>
          
          <View style={styles.totalDebtContainer}>
            <Text style={styles.totalDebtLabel}>Total Hutang</Text>
            <Text style={[
              styles.totalDebtAmount,
              { color: getDebtColor(totalDebt) }
            ]}>
              {formatCurrency(totalDebt)}
            </Text>
          </View>
        </View>

        {/* Transactions List */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>
            Transaksi Berhutang ({transactions.length})
          </Text>
          
          {transactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Icon name="check-circle" size={64} color={Colors.success} />
              <Text style={styles.emptyTitle}>Semua Lunas!</Text>
              <Text style={styles.emptyText}>Tidak ada transaksi berhutang</Text>
            </View>
          ) : (
            transactions.map(renderTransaction)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  headerCard: {
    backgroundColor: Colors.primary,
    margin: 20,
    borderRadius: 20,
    padding: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  customerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
  },
  totalDebtContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  totalDebtLabel: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  totalDebtAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  transactionsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginBottom: 16,
  },
  transactionCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  transactionInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  transactionDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  debtValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.success,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 8,
  },
});

export default CustomerDetailScreen;
