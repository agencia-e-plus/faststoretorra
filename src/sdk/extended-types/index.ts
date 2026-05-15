import { StoreOffer as CoreStoreOffer, Scalars } from '@faststore/core/@generated/graphql';

// Precisa ser alterado quando houver mudanças no resolvers
// Por algum motivo, o deploy está falhando pois a Vtex não está gerando os tipos corretamente
// Localmente, os tipos funcionam normalmente
export type UnitPriceSpecification = {
	billingDuration: Scalars['Float']['output'];
	billingIncrement: Scalars['Float']['output'];
	priceComponentType: Scalars['String']['output'];
	priceType: Scalars['String']['output'];
};

export interface StoreOffer extends CoreStoreOffer {
	priceSpecification: Array<UnitPriceSpecification>;
}
