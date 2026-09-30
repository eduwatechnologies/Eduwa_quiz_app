import { apiFetchWithAuth } from '@/lib/api/client';
import {
  TokenBalance,
  BuyTokensRequest,
  BuyTokensResponse,
  ListTransactionsResponse,
} from '@/lib/api/types';

export const tokensApi = {
  async getWallet(): Promise<TokenBalance> {
    return apiFetchWithAuth<TokenBalance>('/tokens');
  },

  async buyTokens(data: BuyTokensRequest): Promise<BuyTokensResponse> {
    return apiFetchWithAuth<BuyTokensResponse>('/tokens/buy', {
      method: 'POST',
      body: data,
    });
  },

  async listTransactions(): Promise<ListTransactionsResponse> {
    return apiFetchWithAuth<ListTransactionsResponse>('/tokens/transactions');
  },
};
