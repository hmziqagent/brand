import { searchOptions, type DonateOption, type DonateRoute } from "@hmziqrs/brand-core/donate/chains";
import { coinOf, namedChainId, routeOf, startState } from "@hmziqrs/brand-core/donate/state";

export {
  groupAddress,
  loadQrEncoder,
  noQr,
  qrPath,
  shortAddress,
  type QrEncoder,
} from "@hmziqrs/brand-core/donate/state";

export class DonateState {
  options: readonly DonateOption[];
  coinId = $state("");
  chainId = $state("");
  query = $state("");

  constructor(options: readonly DonateOption[], coin?: string, chain?: string) {
    this.options = options;
    const start = startState(options, coin, chain);
    this.coinId = start.coinId;
    this.chainId = start.chainId;
  }

  coin = $derived.by(() => coinOf(this.options, this.coinId));
  route: DonateRoute = $derived.by(() => routeOf(this.coin, this.chainId));
  results = $derived.by(() => searchOptions(this.options, this.query));

  pick(id: string) {
    this.coinId = id;
    const named = namedChainId(coinOf(this.options, id), this.query);
    if (named) this.chainId = named;
  }
}
