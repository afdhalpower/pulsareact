import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Colors } from '../theme/colors';
import { StorageService } from '../services/StorageService';
import { formatCurrency } from '../utils/formatters';

const CustomerListScreen = ({ navigation }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCustomers = async () => {
    try {
      const customersWithDebt = await StorageService.getCustomersWithDebt();
      setCustomers(customersWithDebt);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCustomers();
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadCustomers();
    });

    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    loadCustomers();
  };

  const getDebtColor = (totalDebt) => {
    if (totalDebt <= 0) return '#4CAF50';
    if (totalDebt < 50000) return '#FFC107';
    if (totalDebt <= 100000) return '#FF9800';
    return '#F44336';
  };

  const getDebtIcon = (totalDebt) => {
    if (totalDebt <= 0) return 'check-circle';
    if (totalDebt < 50000) return 'alert-circle';
    if (totalDebt <= 100000) return 'alert';
    return 'alert-octagon';
  };

  const renderCustomer = ({ item }) => (
    <TouchableOpacity
      style={styles.customerCard}
      onPress={() => navigation.navigate('CustomerDetail', { customer: item })}
      activeOpacity={0.7}
    >
      <View style={styles.customerInfo}>
        <View style={[
          styles.avatarContainer,
          { backgroundColor: getDebtColor(item.totalDebt) + '20' }
        ]}>
          <Icon 
            name="account" 
            size={32} 
            color={getDebtColor(item.totalDebt)} 
          />
        </View>
        <View style={styles.customerDetails}>
          <Text style={styles.customerName}>{item.name}</Text>
          <Text style={styles.customerPhone}>{item.phoneNumber}</Text>
          <Text style={styles.transactionCount}>
            {item.transactions?.length || 0} transaksi berhutang
          </Text>
        </View>
      </View>
      <View style={styles.debtContainer}>
        <Icon 
          name={getDebtIcon(item.totalDebt)} 
          size={20} 
          color={getDebtColor(item.totalDebt)} 
        />
        <Text style={[
          styles.debtAmount,
          { color: getDebtColor(item.totalDebt) }
        ]}>
          {formatCurrency(item.totalDebt)}
        </Text>
      </View>
      <Icon name="chevron-right" size={24} color={Colors.light.textSecondary} />
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="account-check" size={80} color={Colors.light.textSecondary} />
      <Text style={styles.emptyTitle}>Tidak Ada Hutang</Text>
      <Text style={styles.emptyText}>Semua pelanggan sudah lunas</Text>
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
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daftar Hutang</Text>
        <View style={styles.badgeContainer}>
          <Icon name="account-group" size={20} color={Colors.primary} />
          <Text style={styles.badgeText}>{customers.length} pelanggan</Text>
        </View>
      </View>

      <FlatList
        data={customers}
        renderItem={renderCustomer}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.light.text,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  listContent: {
    padding: 20,
    flexGrow: 1,
  },
  customerCard: {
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
  customerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerDetails: {
    flex: 1,
    marginLeft: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  transactionCount: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  debtContainer: {
    alignItems: 'flex-end',
    marginRight: 12,
  },
  debtAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default CustomerListScreen;
