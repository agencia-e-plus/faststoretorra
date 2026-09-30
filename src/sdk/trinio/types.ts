export interface TrinioOrderFormItem {
	id?: string | number;
	productId?: string;
	name?: string;
	skuName?: string;
	quantity?: number;
	price?: number;
	listPrice?: number;
	sellingPrice?: number;
	additionalInfo?: { brandName?: string };
	productCategoryIds?: string;
	productCategories?: Record<string, string>;
}

export interface TrinioOrderForm {
	value?: number;
	items?: TrinioOrderFormItem[];
	marketingData?: { coupon?: string | null } | null;
	storePreferencesData?: { currencyCode?: string };
	shippingData?: {
		logisticsInfo?: Array<{ selectedSla?: string | null }>;
	};
	paymentData?: {
		payments?: Array<{ paymentSystem?: string }>;
		paymentSystems?: Array<{
			id: number | string;
			name?: string;
			groupName?: string;
		}>;
	};
}

export type TrinioApp =
	| {
			enabled: true;
			open: (args: { orderFormId: string; entryPoint?: string }) => Promise<{ error?: Error }>;
			getCachedOrderForm: () => Readonly<TrinioOrderForm> | undefined;
	  }
	| {
			enabled: false;
			error?: Error;
	  };

export type TrinioTrackingArgs = {
	orderForm?: Readonly<TrinioOrderForm>;
	fields?: Array<{
		name?: string;
		hadValue?: boolean;
		changed?: boolean;
	}>;
};

export type TrinioTrackingCallback = (args: TrinioTrackingArgs) => Promise<void>;

export type TrinioCheckoutSdk = {
	createCheckout: (
		merchantId: string,
		props: {
			vtexAccountName: string;
			vtexEndpointAPI: string;
			vtexPublicEndpoint: string;
			vtexWorkspace: string;
			onErrorFallback: (error: unknown) => void;
			trackBeginCheckout: TrinioTrackingCallback;
			trackAddShippingInfo: TrinioTrackingCallback;
			trackAddPaymentInfo: TrinioTrackingCallback;
		},
	) => {
		startApp: () => Promise<TrinioApp>;
	};
};

declare global {
	interface Window {
		TrinioCheckout?: TrinioCheckoutSdk;
		vtex?: {
			accountName?: string;
			endpointAPI?: string;
			renderRuntime?: {
				publicEndpoint?: string;
				workspace?: string;
			};
		};
	}
}
