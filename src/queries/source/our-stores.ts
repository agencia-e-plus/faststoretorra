import { gql } from 'src/faststore/api';

export const ourStoresQuerySource = gql(`
  query OurStores($lat: Float, $lon: Float) {
    ourStores(lat: $lat, lon: $lon) {
      name
      city
      address2
      addressFull
      zipcode
      region
      openHours {
        monday
        tuesday
        wednesday
        thursday
        friday
        saturday
        sunday
      }
      specificHours {
        open {
          startsAt
          openHours
        }
        close {
          startsAt
          openHours
        }
      }
      contacts {
        email
        phoneNumbers
        name
        fax
        partooPhoneNumber
      }
      dist
      lat
      lon
      neighborhood
      customFields {
        id
        type
        order
        name
        value
      }
      status
    }
  }
`);
