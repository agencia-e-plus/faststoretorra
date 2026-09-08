import { gql } from 'src/faststore/api';

export const wishlistQuerySource = gql(`
  query Wishlist($userId: String!) {
    wishlist(userId: $userId) {
      id
      userId
      items {
        id
        userId
        productId
        skuId
      }
    }
  }
`);

export const addWishlistItemMutationSource = gql(`
  mutation AddWishlistItem($userId: String!, $item: WishlistItemInput!) {
    addWishlistItem(userId: $userId, item: $item) {
      id
      userId
    }
  }
`);

export const removeWishlistItemMutationSource = gql(`
  mutation RemoveWishlistItem($userId: String!, $productId: String!, $skuId: String!) {
    removeWishlistItem(userId: $userId, productId: $productId, skuId: $skuId) {
      id
      userId
    }
  }
`);
