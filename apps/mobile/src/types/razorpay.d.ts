declare module 'react-native-razorpay' {
  export interface RazorpaySuccessResponse {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }

  export interface RazorpayErrorResponse {
    code: number;
    description: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: Record<string, any>;
  }

  export interface RazorpayCheckoutOptions {
    description?: string;
    image?: string;
    currency: string;
    key: string;
    amount: number | string;
    name: string;
    order_id: string;
    prefill?: {
      email?: string;
      contact?: string;
      name?: string;
    };
    theme?: {
      color?: string;
      backdrop_color?: string;
    };
    notes?: Record<string, string>;
    modal?: {
      confirm_close?: boolean;
      ondismiss?: () => void;
      animation?: boolean;
    };
    config?: {
      display?: {
        hide?: Array<{ method: string }>;
        preferences?: {
          show_default_blocks?: boolean;
        };
        sequence?: string[];
        blocks?: Record<string, any>;
      };
    };
    method?: {
      netbanking?: boolean;
      card?: boolean;
      wallet?: boolean;
      upi?: boolean;
      emi?: boolean;
      paylater?: boolean;
      [key: string]: boolean | undefined;
    };
  }

  export default class RazorpayCheckout {
    static open(
      options: RazorpayCheckoutOptions,
      successCallback?: (data: RazorpaySuccessResponse) => void,
      errorCallback?: (data: RazorpayErrorResponse) => void
    ): Promise<RazorpaySuccessResponse>;
  }
}
