import { restaurantService } from '../../services'
import type { RestaurantCard, RestaurantQuery } from '../../types'

/** 통로가 한 번에 주는 최대 개수 */
const PAGE_LIMIT = 100

/** 조건에 맞는 식당 전부. 가까운 곳만 뽑히지 않도록 끝 쪽까지 불러온다. */
export async function getAllRestaurants(
  query: RestaurantQuery,
): Promise<RestaurantCard[]> {
  const restaurants: RestaurantCard[] = []
  for (let page = 1; ; page += 1) {
    const { data, meta } = await restaurantService.getAll({
      ...query,
      page,
      limit: PAGE_LIMIT,
    })
    restaurants.push(...data)
    if (data.length === 0 || restaurants.length >= meta.total) {
      return restaurants
    }
  }
}
