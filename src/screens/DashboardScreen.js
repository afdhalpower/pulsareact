import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../theme/colors';
import { StorageService } from '../services/StorageService';
import { TransactionType, TransactionLabels } from '../models/Transaction';
import { PaymentStatus } from '../models/Transaction';
import { formatCurrency, formatDate } from '../utils/formatters';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
  const [todayTotal, setTodayTotal] = useState(0);
  const [monthTotal, setMonthTotal] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [totalDebt, setTotalDebt] = useState(0);
  const [debtCustomersCount, setDebtCustomersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const transactions = await StorageService.getTransactions();
      
      // Calculate today's total
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayEnd = new Date(today);
      todayEnd.setHours(23, 59, 59, 999);
      
      const todayAmount = await StorageService.getTotalAmount(
        null,
        today.toISOString(),
        todayEnd.toISOString()
      );
      setTodayTotal(todayAmount);

      // Calculate month's total
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      monthEnd.setHours(23, 59, 59, 999);
      
      const monthAmount = await StorageService.getTotalAmount(
        null,
        monthStart.toISOString(),
        monthEnd.toISOString()
      );
      setMonthTotal(monthAmount);

      // Get recent transactions (last 5)
      const recent = transactions.slice(0, 5);
      setRecentTransactions(recent);
      setTotalTransactions(transactions.length);

      // Calculate total debt
      const customersWithDebt = await StorageService.getCustomersWithDebt();
      const debtTotal = customersWithDebt.reduce((sum, c) => sum + c.totalDebt, 0);
      setTotalDebt(debtTotal);
      setDebtCustomersCount(customersWithDebt.length);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const StatCard = ({ title, amount, icon, color, delay }) => (
    <TouchableOpacity
      style={[styles.statCard, { borderColor: color + '20' }]}
      activeOpacity={0.7}
    >
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Icon name={icon} size={28} color={color} />
      </View>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statAmount, { color }]}>{formatCurrency(amount)}</Text>
    </TouchableOpacity>
  );

  const TransactionItem = ({ transaction }) => (
    <TouchableOpacity
      style={styles.transactionItem}
      activeOpacity={0.7}
    >
      <View style={[styles.transactionIcon, { backgroundColor: Colors[transaction.type] + '20' }]}>
        <Icon 
          name={transaction.type === TransactionType.PULSA ? 'cellphone' : 
                 transaction.type === TransactionType.DATA ? 'wifi' :
                 transaction.type === TransactionType.TOKEN ? 'lightning-bolt' :
                 transaction.type === TransactionType.EWALLET ? 'wallet' : 'cash-multiple'}
          size={24}
          color={Colors[transaction.type]}
        />
      </View>
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionType}>{TransactionLabels[transaction.type]}</Text>
        <Text style={styles.transactionProduct}>{transaction.productName || TransactionLabels[transaction.type]}</Text>
        {transaction.paymentStatus === PaymentStatus.HUTANG && (
          <View style={styles.debtBadge}>
            <Icon name="alert-circle" size={12} color={Colors.warning} />
            <Text style={styles.debtBadgeText}>Hutang</Text>
          </View>
        )}
      </View>
      <View style={styles.transactionAmountContainer}>
        <Text style={styles.transactionAmount}>{formatCurrency(transaction.sellingPrice)}</Text>
        <Text style={styles.transactionDate}>{formatDate(transaction.date)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Memuat...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Selamat Datang 👋</Text>
              <Text style={styles.subGreeting}>Kelola transaksi konter Anda</Text>
            </View>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => navigation.navigate('Statistik')}
            >
              <Icon name="chart-bar" size={24} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Hari Ini"
            amount={todayTotal}
            icon="calendar-today"
            color={Colors.primary}
            delay={0}
          />
          <StatCard
            title="Bulan Ini"
            amount={monthTotal}
            icon="calendar-month"
            color={Colors.success}
            delay={100}
          />
        </View>

        {/* Debt Card */}
        {debtCustomersCount > 0 && (
          <TouchableOpacity
            style={styles.debtCard}
            onPress={() => navigation.navigate('DaftarHutang')}
            activeOpacity={0.8}
          >
            <View style={styles.debtCardContent}>
              <View style={styles.debtIconContainer}>
                <Icon name="account-alert" size={32} color={Colors.warning} />
              </View>
              <View style={styles.debtInfo}>
                <Text style={styles.debtTitle}>Total Hutang Pelanggan</Text>
                <Text style={styles.debtCustomers}>{debtCustomersCount} pelanggan berhutang</Text>
              </View>
              <View style={styles.debtAmountContainer}>
                <Text style={styles.debtAmount}>{formatCurrency(totalDebt)}</Text>
                <Icon name="chevron-right" size={24} color={Colors.light.textSecondary} />
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: Colors.primary }]}
            onPress={() => navigation.navigate('Tambah')}
            activeOpacity={0.8}
          >
            <Icon name="plus" size={24} color="#fff" />
            <Text style={styles.quickActionText}>Tambah Transaksi</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: Colors.accent }]}
            onPress={() => navigation.navigate('Riwayat')}
            activeOpacity={0.8}
          >
            <Icon name="history" size={24} color="#fff" />
            <Text style={styles.quickActionText}>Lihat Riwayat</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transaksi Terbaru</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Riwayat')}>
              <Text style={styles.seeAllText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>

          {recentTransactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="receipt" size={64} color={Colors.light.textSecondary} />
              <Text style={styles.emptyText}>Belum ada transaksi</Text>
              <Text style={styles.emptySubtext}>Mulai dengan menambahkan transaksi baru</Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => navigation.navigate('Tambah')}
              >
                <Text style={styles.emptyButtonText}>Tambah Transaksi</Text>
              </TouchableOpacity>
            </View>
          ) : (
            recentTransactions.map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))
          )}
        </View>

        {/* Summary Stats */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Icon name="file-document" size={32} color={Colors.primary} />
            <View style={styles.summaryDetails}>
              <Text style={styles.summaryLabel}>Total Transaksi</Text>
              <Text style={styles.summaryValue}>{totalTransactions}</Text>
            </View>
          </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: Colors.light.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerSection: {
    padding: 20,
    paddingTop: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.light.text,
  },
  subGreeting: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  settingsButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statTitle: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  statAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  debtCard: {
    backgroundColor: Colors.warning + '15',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: Colors.warning + '30',
    shadowColor: Colors.warning,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  debtCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  debtIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.warning + '30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  debtInfo: {
    flex: 1,
    marginLeft: 16,
  },
  debtTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  debtCustomers: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  debtAmountContainer: {
    alignItems: 'flex-end',
  },
  debtAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.warning,
    marginBottom: 4,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  recentSection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.light.text,
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  transactionProduct: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  debtBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warning + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 4,
  },
  debtBadgeText: {
    fontSize: 12,
    color: Colors.warning,
    fontWeight: '600',
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.success,
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  summaryContainer: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryDetails: {
    marginLeft: 16,
    flex: 1,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.light.text,
  },
});

export default DashboardScreen;
