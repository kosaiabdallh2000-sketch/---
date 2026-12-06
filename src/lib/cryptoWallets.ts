import type { CryptoNetworkId } from '../types/store';

export interface CryptoWalletOption {
  id: CryptoNetworkId;
  walletTitleAr: string;
  walletTitleEn: string;
  networkLabelAr: string;
  networkLabelEn: string;
  tokenSymbol: string;
  address: string;
  badgeColor: string;
}

export const CRYPTO_WALLETS: CryptoWalletOption[] = [
  {
    id: 'BTC',
    walletTitleAr: 'المحفظة الأولى · بيتكوين (BTC)',
    walletTitleEn: 'Wallet 1 · Bitcoin (BTC)',
    networkLabelAr: 'شبكة Bitcoin الرئيسية (BTC)',
    networkLabelEn: 'Bitcoin Mainnet (BTC)',
    tokenSymbol: 'BTC',
    address: '16dyqzgfJC9G1tiWPoQ47YUHUmcBTMRjk1',
    badgeColor: '#F7931A',
  },
  {
    id: 'USDT_TRC20',
    walletTitleAr: 'المحفظة الثانية · USDT (TRC20)',
    walletTitleEn: 'Wallet 2 · USDT (TRC20)',
    networkLabelAr: 'شبكة TRON (TRC20)',
    networkLabelEn: 'TRON Network (TRC20)',
    tokenSymbol: 'USDT',
    address: 'TJdTGXBUgtmNMhW3kY6gMQAfYJe6mwYL5h',
    badgeColor: '#26A17B',
  },
  {
    id: 'BNB_BEP20',
    walletTitleAr: 'BNB – BEP20',
    walletTitleEn: 'BNB – BEP20',
    networkLabelAr: 'شبكة BNB Smart Chain (BEP20)',
    networkLabelEn: 'BNB Smart Chain (BEP20)',
    tokenSymbol: 'BNB',
    address: '0xa4e0763bb84e9ce60ef8db192cff287fdd4584c4',
    badgeColor: '#F0B90B',
  },
];

export function getCryptoWalletById(id: CryptoNetworkId): CryptoWalletOption {
  return CRYPTO_WALLETS.find((w) => w.id === id) || CRYPTO_WALLETS[0];
}
