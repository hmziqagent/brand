import type { DonateWalletLabels } from "@hmziqrs/brand-core/props";
import { brandkit_donate_amount_label } from "$paraglide/messages/brandkit_donate_amount_label.js";
import { brandkit_donate_available } from "$paraglide/messages/brandkit_donate_available.js";
import { brandkit_donate_bitcoin_pending } from "$paraglide/messages/brandkit_donate_bitcoin_pending.js";
import { brandkit_donate_chain_pending } from "$paraglide/messages/brandkit_donate_chain_pending.js";
import { brandkit_donate_enter_amount } from "$paraglide/messages/brandkit_donate_enter_amount.js";
import { brandkit_donate_from } from "$paraglide/messages/brandkit_donate_from.js";
import { brandkit_donate_open_wallet_app } from "$paraglide/messages/brandkit_donate_open_wallet_app.js";
import { brandkit_donate_pay_from_app } from "$paraglide/messages/brandkit_donate_pay_from_app.js";
import { brandkit_donate_pending } from "$paraglide/messages/brandkit_donate_pending.js";
import { brandkit_donate_rejected } from "$paraglide/messages/brandkit_donate_rejected.js";
import { brandkit_donate_send } from "$paraglide/messages/brandkit_donate_send.js";
import { brandkit_donate_send_all } from "$paraglide/messages/brandkit_donate_send_all.js";
import { brandkit_donate_send_another } from "$paraglide/messages/brandkit_donate_send_another.js";
import { brandkit_donate_send_from_browser } from "$paraglide/messages/brandkit_donate_send_from_browser.js";
import { brandkit_donate_sent } from "$paraglide/messages/brandkit_donate_sent.js";
import { brandkit_donate_step_approve } from "$paraglide/messages/brandkit_donate_step_approve.js";
import { brandkit_donate_step_chain } from "$paraglide/messages/brandkit_donate_step_chain.js";
import { brandkit_donate_step_connect } from "$paraglide/messages/brandkit_donate_step_connect.js";
import { brandkit_donate_step_connect_any } from "$paraglide/messages/brandkit_donate_step_connect_any.js";
import { brandkit_donate_step_network } from "$paraglide/messages/brandkit_donate_step_network.js";
import { brandkit_donate_testnet } from "$paraglide/messages/brandkit_donate_testnet.js";
import { brandkit_donate_view_on } from "$paraglide/messages/brandkit_donate_view_on.js";
import { brandkit_donate_waiting } from "$paraglide/messages/brandkit_donate_waiting.js";
import { brandkit_donate_wallet_add_chain } from "$paraglide/messages/brandkit_donate_wallet_add_chain.js";
import { brandkit_donate_wallet_cancelled } from "$paraglide/messages/brandkit_donate_wallet_cancelled.js";
import { brandkit_donate_wallet_group } from "$paraglide/messages/brandkit_donate_wallet_group.js";
import { brandkit_donate_wallet_holds } from "$paraglide/messages/brandkit_donate_wallet_holds.js";
import { brandkit_donate_wallet_insufficient } from "$paraglide/messages/brandkit_donate_wallet_insufficient.js";
import { brandkit_donate_wallet_insufficient_fee } from "$paraglide/messages/brandkit_donate_wallet_insufficient_fee.js";
import { brandkit_donate_wallet_missing } from "$paraglide/messages/brandkit_donate_wallet_missing.js";
import { brandkit_donate_wallet_not_allowed } from "$paraglide/messages/brandkit_donate_wallet_not_allowed.js";
import { brandkit_donate_wallet_refused } from "$paraglide/messages/brandkit_donate_wallet_refused.js";

function defaultWalletLabels(): DonateWalletLabels {
  return {
    group: brandkit_donate_wallet_group(),
    testnet: brandkit_donate_testnet(),
    sendFromBrowser: (ticker, chain) => brandkit_donate_send_from_browser({ ticker, chain }),
    enterAmount: (ticker) => brandkit_donate_enter_amount({ ticker }),
    walletHolds: (amount, ticker, chain) => brandkit_donate_wallet_holds({ amount, ticker, chain }),
    rejected: (chain) => brandkit_donate_rejected({ chain }),
    amountLabel: (ticker) => brandkit_donate_amount_label({ ticker }),
    send: brandkit_donate_send(),
    sendAll: brandkit_donate_send_all(),
    available: (amount, ticker) => brandkit_donate_available({ amount, ticker }),
    from: (account) => brandkit_donate_from({ account }),
    pending: brandkit_donate_pending(),
    waiting: brandkit_donate_waiting(),
    connect: (wallet) => brandkit_donate_step_connect({ wallet }),
    connectAny: brandkit_donate_step_connect_any(),
    network: (chain) => brandkit_donate_step_network({ chain }),
    approve: brandkit_donate_step_approve(),
    confirm: (chain) => brandkit_donate_step_chain({ chain }),
    sent: (amount, ticker, chain) => brandkit_donate_sent({ amount, ticker, chain }),
    bitcoinPending: brandkit_donate_bitcoin_pending(),
    chainPending: (chain) => brandkit_donate_chain_pending({ chain }),
    viewOn: (host) => brandkit_donate_view_on({ host }),
    sendAnother: brandkit_donate_send_another(),
    walletMissing: (family, chain, wallets) => brandkit_donate_wallet_missing({ family, chain, wallets }),
    payFromApp: brandkit_donate_pay_from_app(),
    openWalletApp: brandkit_donate_open_wallet_app(),
    cancelled: brandkit_donate_wallet_cancelled(),
    addChain: (chain) => brandkit_donate_wallet_add_chain({ chain }),
    notAllowed: (chain) => brandkit_donate_wallet_not_allowed({ chain }),
    insufficient: (ticker, fee) =>
      fee
        ? brandkit_donate_wallet_insufficient_fee({ ticker, native: fee })
        : brandkit_donate_wallet_insufficient({ ticker }),
    refused: brandkit_donate_wallet_refused(),
  };
}

export function donateWalletLabels(labels: Partial<DonateWalletLabels> = {}): DonateWalletLabels {
  const given = Object.fromEntries(Object.entries(labels).filter(([, value]) => value !== undefined));
  return { ...defaultWalletLabels(), ...given };
}
