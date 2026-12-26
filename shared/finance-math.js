/* ==========================================================================
   投資工具互動研究室 — Pure JS Financial Mathematics Engine
   - Compound Interest & DRIP vs Inflation
   - Valuation (EPS x P/E Davis Double Play)
   - Futures Leverage, Margin & Forced Liquidation
   - Black-Scholes-Merton Option Pricing & Analytical Greeks
   - Multi-leg Option Payoff Strategies
   - Discrete Bond Pricing, Macaulay/Modified Duration & Convexity
   - 60-Step Macro Scenario Cross-Asset Simulator
   ========================================================================== */
(function (root) {
  'use strict';

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  /* 1. Compound Interest & DRIP */
  function simulateCompound(opts) {
    var principal = Math.max(0, Number(opts.principal) || 0);
    var monthly = Math.max(0, Number(opts.monthlyContribution) || 0);
    var annualRate = (Number(opts.annualRate) || 0) / 100;
    var dividendYield = Math.max(0, Number(opts.dividendYield) || 0) / 100;
    var years = Math.max(1, Math.round(Number(opts.years) || 10));
    var inflation = Math.max(0, Number(opts.inflationRate) || 0) / 100;

    var totalRate = annualRate;
    var priceGrowthRate = Math.max(-0.99, annualRate - dividendYield);

    var monthlyTotal = Math.pow(1 + totalRate, 1 / 12) - 1;
    var monthlyPrice = Math.pow(1 + priceGrowthRate, 1 / 12) - 1;
    // Derive monthly dividend from the gap so total monthly return matches monthlyTotal (DRIP >= noDrip for totalRate >= 0)
    var monthlyDiv = Math.max(0, monthlyTotal - monthlyPrice);

    var dripBal = principal;
    var noDripStock = principal;
    var noDripCashDiv = 0;
    var cashNominal = principal;
    var contributed = principal;

    var points = [{
      year: 0,
      drip: principal,
      noDrip: principal,
      cashReal: principal,
      contributed: principal
    }];

    for (var y = 1; y <= years; y++) {
      for (var m = 0; m < 12; m++) {
        dripBal = dripBal * (1 + monthlyTotal) + monthly;

        noDripCashDiv += noDripStock * monthlyDiv;
        noDripStock = noDripStock * (1 + monthlyPrice) + monthly;

        cashNominal += monthly;
        contributed += monthly;
      }
      var discount = Math.pow(1 + inflation, y);
      points.push({
        year: y,
        drip: dripBal,
        noDrip: noDripStock + noDripCashDiv,
        cashReal: cashNominal / discount,
        contributed: contributed
      });
    }

    var last = points[points.length - 1];
    return {
      points: points,
      summary: {
        contributed: last.contributed,
        finalDrip: last.drip,
        finalNoDrip: last.noDrip,
        finalCashReal: last.cashReal,
        dripGain: last.drip - last.contributed,
        dripBonusOverNoDrip: last.drip - last.noDrip
      }
    };
  }

  /* 2. EPS x P/E Valuation Scale */
  function evaluateValuation(opts) {
    var eps = Math.max(0.1, Number(opts.eps) || 10);
    var growthPct = Number(opts.growthRate) || 0;
    var years = Math.max(1, Number(opts.years) || 3);
    var currentPE = Math.max(1, Number(opts.currentPE) || 15);
    var futurePE = Math.max(1, Number(opts.futurePE) || 15);

    var currentPrice = eps * currentPE;
    var earningsFactor = Math.pow(1 + growthPct / 100, years);
    var futureEps = eps * earningsFactor;
    var multipleFactor = futurePE / currentPE;
    var futurePrice = futureEps * futurePE;
    var totalReturnPct = (futurePrice / currentPrice - 1) * 100;

    var verdict = '穩定隨獲利成長';
    if (growthPct > 3 && futurePE > currentPE * 1.05) {
      verdict = '戴維斯雙擊（獲利成長 × 估值擴張）';
    } else if (growthPct < -2 && futurePE < currentPE * 0.95) {
      verdict = '戴維斯雙殺（獲利下滑 × 估值壓縮）';
    } else if (growthPct > 3 && futurePE < currentPE * 0.95) {
      verdict = totalReturnPct >= 0 ? '獲利成長抵銷估值下修' : '估值下修幅度大於獲利成長';
    } else if (growthPct <= 3 && futurePE > currentPE * 1.05) {
      verdict = totalReturnPct >= 0 ? '估值膨脹推升（需防修正風險）' : '獲利下滑幅度大於估值擴張';
    } else if (growthPct <= 3 && futurePE < currentPE * 0.95) {
      verdict = '估值壓縮拖累股價';
    } else if (growthPct < 0) {
      verdict = '獲利下滑拖累股價';
    } else if (growthPct === 0) {
      verdict = '獲利與估值大致持平';
    }

    return {
      currentPrice: currentPrice,
      futureEps: futureEps,
      futurePrice: futurePrice,
      totalReturnPct: totalReturnPct,
      earningsFactor: earningsFactor,
      multipleFactor: multipleFactor,
      verdict: verdict
    };
  }

  /* 3. Futures Margin & Forced Liquidation */
  function simulateFutures(opts) {
    var side = opts.side === 'short' ? -1 : 1;
    var entryPrice = Number(opts.entryPrice) || 22000;
    var currentPrice = Number(opts.currentPrice);
    if (!isFinite(currentPrice)) currentPrice = entryPrice;
    var contracts = Math.max(1, Math.round(Number(opts.contracts) || 1));
    var multiplier = Math.max(1, Number(opts.multiplier) || 10);
    var initialMargin = Math.max(1, Number(opts.initialMargin) || 16500);
    var maintenanceMargin = Math.max(1, Number(opts.maintenanceMargin) || 12650);

    var totalInitial = initialMargin * contracts;
    var totalMaint = maintenanceMargin * contracts;
    var liquidationThreshold = totalInitial * 0.25;

    var notional = entryPrice * multiplier * contracts;
    var effectiveLeverage = notional / totalInitial;

    var pointDiff = (currentPrice - entryPrice) * side;
    var pnl = pointDiff * multiplier * contracts;
    var equity = totalInitial + pnl;
    var returnOnMarginPct = (pnl / totalInitial) * 100;
    var maintenanceRatio = (equity / totalInitial) * 100;

    var status = 'safe';
    var statusLabel = '安全水位';
    if (equity <= liquidationThreshold) {
      status = 'liquidated';
      statusLabel = '觸發強制平倉（斷頭）';
    } else if (equity < totalMaint) {
      status = 'margin_call';
      statusLabel = '低於維持保證金（發出追繳通知）';
    } else if (equity < totalInitial * 0.9) {
      status = 'warning';
      statusLabel = '虧損警戒區';
    }

    var denom = multiplier * contracts;
    var marginCallMove = (totalInitial - totalMaint) / denom;
    var liqMove = (totalInitial - liquidationThreshold) / denom;

    var marginCallPrice = side === 1 ? entryPrice - marginCallMove : entryPrice + marginCallMove;
    var liquidationPrice = side === 1 ? entryPrice - liqMove : entryPrice + liqMove;

    // Spot equivalent using exact same initial capital (1x unleveraged)
    var spotReturnPct = ((currentPrice - entryPrice) / entryPrice) * side * 100;
    var spotPnl = totalInitial * (spotReturnPct / 100);

    return {
      side: side === 1 ? 'long' : 'short',
      notional: notional,
      effectiveLeverage: effectiveLeverage,
      totalInitialMargin: totalInitial,
      totalMaintenanceMargin: totalMaint,
      liquidationThreshold: liquidationThreshold,
      pointDiff: pointDiff,
      pnl: pnl,
      equity: equity,
      returnOnMarginPct: returnOnMarginPct,
      maintenanceRatio: maintenanceRatio,
      status: status,
      statusLabel: statusLabel,
      marginCallPrice: marginCallPrice,
      liquidationPrice: liquidationPrice,
      spotReturnPct: spotReturnPct,
      spotPnl: spotPnl
    };
  }

  /* 4. Normal PDF / CDF & Black-Scholes-Merton */
  var INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI);

  function normalPDF(x) {
    return INV_SQRT_2PI * Math.exp(-0.5 * x * x);
  }

  function normalCDF(x) {
    var sign = x < 0 ? -1 : 1;
    var absX = Math.abs(x) / Math.sqrt(2);
    var t = 1 / (1 + 0.3275911 * absX);
    var a1 = 0.254829592;
    var a2 = -0.284496736;
    var a3 = 1.421413741;
    var a4 = -1.453152027;
    var a5 = 1.061405429;
    var erf = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
    return 0.5 * (1 + sign * erf);
  }

  function blackScholes(opts) {
    var S = Math.max(0.01, Number(opts.S) || 100);
    var K = Math.max(0.01, Number(opts.K) || 100);
    var T = Math.max(0, Number(opts.T) || 0);
    var r = isFinite(opts.r) ? Number(opts.r) : 0.03;
    var sigma = Math.max(0.001, Number(opts.sigma) || 0.2);
    var isCall = (opts.type || 'call').toLowerCase() === 'call';

    var intrinsic = isCall ? Math.max(0, S - K) : Math.max(0, K - S);

    if (T <= 1e-6) {
      var stepDelta = 0;
      if (isCall) {
        stepDelta = S > K ? 1 : (S < K ? 0 : 0.5);
      } else {
        stepDelta = S < K ? -1 : (S > K ? 0 : -0.5);
      }
      return {
        price: intrinsic,
        intrinsic: intrinsic,
        timeValue: 0,
        delta: stepDelta,
        gamma: 0,
        thetaPerDay: 0,
        vegaPerPct: 0
      };
    }

    var sqrtT = Math.sqrt(T);
    var d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    var d2 = d1 - sigma * sqrtT;
    var discK = K * Math.exp(-r * T);

    var nd1 = normalCDF(d1);
    var nd2 = normalCDF(d2);
    var pdfD1 = normalPDF(d1);

    var price, delta, thetaAnnual;
    if (isCall) {
      price = S * nd1 - discK * nd2;
      delta = nd1;
      thetaAnnual = -(S * pdfD1 * sigma) / (2 * sqrtT) - r * discK * nd2;
    } else {
      price = discK * normalCDF(-d2) - S * normalCDF(-d1);
      delta = nd1 - 1;
      thetaAnnual = -(S * pdfD1 * sigma) / (2 * sqrtT) + r * discK * normalCDF(-d2);
    }

    var gamma = pdfD1 / (S * sigma * sqrtT);
    var thetaPerDay = thetaAnnual / 365;
    var vegaPerPct = (S * pdfD1 * sqrtT) / 100;

    return {
      price: Math.max(intrinsic, price),
      intrinsic: intrinsic,
      timeValue: Math.max(0, price - intrinsic),
      delta: delta,
      gamma: gamma,
      thetaPerDay: thetaPerDay,
      vegaPerPct: vegaPerPct
    };
  }

  /* 5. Multi-leg Option Strategy Evaluator */
  function getStrategyLegs(strategyId, K) {
    var step = K > 5000 ? 400 : (K > 500 ? 50 : Math.max(5, Math.round(K * 0.05)));
    switch (strategyId) {
      case 'buy_call':
        return {
          name: '買進買權（Buy Call）',
          spotLeg: 0,
          legs: [{ type: 'call', K: K, qty: 1 }],
          maxProfitLabel: '理論無限（隨價格大漲放大）',
          maxLossLabel: '有限（最大為投入權利金）'
        };
      case 'buy_put':
        return {
          name: '買進賣權（Buy Put）',
          spotLeg: 0,
          legs: [{ type: 'put', K: K, qty: 1 }],
          maxProfitLabel: '有限但極高（標的跌至 0）',
          maxLossLabel: '有限（最大為投入權利金）'
        };
      case 'sell_call':
        return {
          name: '賣出買權（Sell Call）',
          spotLeg: 0,
          legs: [{ type: 'call', K: K, qty: -1 }],
          maxProfitLabel: '有限（最大為收取權利金）',
          maxLossLabel: '理論無限（須繳保證金）'
        };
      case 'sell_put':
        return {
          name: '賣出賣權（Sell Put）',
          spotLeg: 0,
          legs: [{ type: 'put', K: K, qty: -1 }],
          maxProfitLabel: '有限（最大為收取權利金）',
          maxLossLabel: '極大（履約價減權利金）'
        };
      case 'covered_call':
        return {
          name: '掩護性買權（Covered Call）',
          spotLeg: 1,
          legs: [{ type: 'call', K: K + step, qty: -1 }],
          maxProfitLabel: '鎖定於（上方履約價 − 進場價）+ 權利金',
          maxLossLabel: '近似持有現貨（權利金提供小幅緩衝）'
        };
      case 'bull_call_spread':
        return {
          name: '多頭價差（Bull Call Spread）',
          spotLeg: 0,
          legs: [
            { type: 'call', K: K, qty: 1 },
            { type: 'call', K: K + step, qty: -1 }
          ],
          maxProfitLabel: '有限（履約價差 − 淨權利金）',
          maxLossLabel: '有限（淨付出權利金）'
        };
      case 'long_straddle':
        return {
          name: '買進跨式（Long Straddle）',
          spotLeg: 0,
          legs: [
            { type: 'call', K: K, qty: 1 },
            { type: 'put', K: K, qty: 1 }
          ],
          maxProfitLabel: '上檔理論無限、下檔極高（標的跌至 0）',
          maxLossLabel: '有限（兩筆權利金總和）'
        };
      default:
        return getStrategyLegs('buy_call', K);
    }
  }

  function evaluateOptionStrategy(opts) {
    var strategyId = opts.strategyId || 'buy_call';
    var S = Math.max(0.01, Number(opts.S) || 100);
    var K = Math.max(0.01, Number(opts.K) || 100);
    var T = Math.max(0, Number(opts.T) || 0);
    var r = isFinite(opts.r) ? Number(opts.r) : 0.03;
    var sigma = Math.max(0.01, Number(opts.sigma) || 0.22);
    var multiplier = Math.max(1, Number(opts.multiplier) || 1);

    // Entry pricing reference: bought/sold at initial T0 (defaults to max(T, 30/365)) and entry spot S0 = K
    var entryS = Number(opts.entryS) || K;
    var entryT = Number(opts.entryT) || Math.max(T, 30 / 365);
    var entrySigma = Number(opts.entrySigma) || sigma;

    var spec = getStrategyLegs(strategyId, K);

    var entryCashflow = 0; // positive = debit paid, negative = credit received
    var currentVal = 0;
    var expiryVal = 0;
    var delta = spec.spotLeg;
    var gamma = 0;
    var thetaPerDay = 0;
    var vegaPerPct = 0;

    for (var i = 0; i < spec.legs.length; i++) {
      var leg = spec.legs[i];
      var refBs = blackScholes({ S: entryS, K: leg.K, T: entryT, r: r, sigma: entrySigma, type: leg.type });
      var curBs = blackScholes({ S: S, K: leg.K, T: T, r: r, sigma: sigma, type: leg.type });
      var expBs = blackScholes({ S: S, K: leg.K, T: 0, r: r, sigma: sigma, type: leg.type });

      entryCashflow += leg.qty * refBs.price;
      currentVal += leg.qty * curBs.price;
      expiryVal += leg.qty * expBs.price;

      delta += leg.qty * curBs.delta;
      gamma += leg.qty * curBs.gamma;
      thetaPerDay += leg.qty * curBs.thetaPerDay;
      vegaPerPct += leg.qty * curBs.vegaPerPct;
    }

    var spotPnl = spec.spotLeg * (S - entryS);
    var currentPnl = (spotPnl + currentVal - entryCashflow) * multiplier;
    var expiryPnl = (spotPnl + expiryVal - entryCashflow) * multiplier;

    // Numerical breakeven scan around K
    var span = K * 0.45;
    var minS = Math.max(1, K - span);
    var maxS = K + span;
    var steps = 240;
    var breakevens = [];
    var prevVal = null;
    for (var st = 0; st <= steps; st++) {
      var testS = minS + (maxS - minS) * (st / steps);
      var testExp = spec.spotLeg * (testS - entryS);
      for (var j = 0; j < spec.legs.length; j++) {
        var l = spec.legs[j];
        var iv = l.type === 'call' ? Math.max(0, testS - l.K) : Math.max(0, l.K - testS);
        testExp += l.qty * iv;
      }
      testExp = (testExp - entryCashflow) * multiplier;
      if (prevVal !== null && ((prevVal < 0 && testExp >= 0) || (prevVal > 0 && testExp <= 0))) {
        var frac = Math.abs(prevVal) / (Math.abs(prevVal) + Math.abs(testExp) || 1);
        var prevS = minS + (maxS - minS) * ((st - 1) / steps);
        breakevens.push(prevS + (testS - prevS) * frac);
      }
      prevVal = testExp;
    }

    return {
      strategyId: strategyId,
      name: spec.name,
      entryCost: entryCashflow * multiplier,
      currentPnl: currentPnl,
      expiryPnl: expiryPnl,
      maxProfitLabel: spec.maxProfitLabel,
      maxLossLabel: spec.maxLossLabel,
      breakevens: breakevens,
      greeks: {
        delta: delta,
        gamma: gamma,
        thetaPerDay: thetaPerDay * multiplier,
        vegaPerPct: vegaPerPct * multiplier
      }
    };
  }

  /* 6. Bond Pricing, Duration & Convexity */
  function bondPricing(opts) {
    var faceValue = Math.max(100, Number(opts.faceValue) || 1000);
    var couponRate = Math.max(0, Number(opts.couponRate) || 0) / 100;
    var marketYield = Math.max(0.0001, Number(opts.marketYield) || 0.01) / 100;
    var years = Math.max(0.5, Number(opts.years) || 10);
    var freq = Math.max(1, Math.round(Number(opts.frequency) || 2));

    var n = Math.max(1, Math.round(years * freq));
    var c = (faceValue * couponRate) / freq;
    var y = marketYield / freq;

    var price = 0;
    var weightedT = 0;
    var convSum = 0;
    var cashflows = [];

    for (var t = 1; t <= n; t++) {
      var isLast = t === n;
      var cf = c + (isLast ? faceValue : 0);
      var df = Math.pow(1 + y, -t);
      var pv = cf * df;
      var timeYears = t / freq;

      price += pv;
      weightedT += timeYears * pv;
      convSum += pv * t * (t + 1);

      cashflows.push({
        period: t,
        year: timeYears,
        coupon: c,
        principal: isLast ? faceValue : 0,
        cashflow: cf,
        pv: pv
      });
    }

    var macaulayDuration = price > 0 ? weightedT / price : 0;
    var modifiedDuration = macaulayDuration / (1 + y);
    var convexity = price > 0 ? convSum / (price * freq * freq * Math.pow(1 + y, 2)) : 0;

    return {
      price: price,
      pricePctOfPar: (price / faceValue) * 100,
      macaulayDuration: macaulayDuration,
      modifiedDuration: modifiedDuration,
      convexity: convexity,
      cashflows: cashflows
    };
  }

  /* 7. 60-Day Macro Scenario Simulator */
  var MACRO_SCENARIOS = {
    bull: {
      id: 'bull',
      name: '溫和長多牛市',
      subtitle: '企業獲利穩健，股市 60 天上漲 +18%，利率與波動率維持穩定。',
      stockEnd: 0.18,
      yieldDelta: 0.0,
      ivStart: 0.18,
      ivEnd: 0.16,
      wobble: 0.012
    },
    rate_hike: {
      id: 'rate_hike',
      name: '央行暴力升息',
      subtitle: '通膨重燃引發利率急升 2.0 個百分點，估值收縮使股市回檔 -12%，長債同步承壓。',
      stockEnd: -0.12,
      yieldDelta: 2.0,
      ivStart: 0.20,
      ivEnd: 0.28,
      wobble: 0.02
    },
    crash: {
      id: 'crash',
      name: '黑天鵝閃崩事件',
      subtitle: '突發系統性衝擊導致股市急跌 -25%，隱含波動率飆升逾倍（20% → 48%），資金湧入美債避險並壓低殖利率 1.0 個百分點。',
      stockEnd: -0.25,
      yieldDelta: -1.0,
      ivStart: 0.20,
      ivEnd: 0.48,
      wobble: 0.032,
      shockDip: true
    },
    sideways: {
      id: 'sideways',
      name: '區間震盪 60 天',
      subtitle: '多空拉鋸無明顯方向，股市 60 天收平（0%），選擇權買方承受時間價值耗損。',
      stockEnd: 0.0,
      yieldDelta: 0.1,
      ivStart: 0.24,
      ivEnd: 0.18,
      wobble: 0.035
    },
    recession_cut: {
      id: 'recession_cut',
      name: '景氣衰退啟動降息',
      subtitle: '經濟降溫使股市溫和下跌 -10%，央行大幅降息 1.5 個百分點，推升長天期債券價格。',
      stockEnd: -0.10,
      yieldDelta: -1.5,
      ivStart: 0.22,
      ivEnd: 0.30,
      wobble: 0.018
    }
  };

  function calcMaxDrawdown(values) {
    var peak = values[0] || 1;
    var maxDd = 0;
    for (var i = 0; i < values.length; i++) {
      if (values[i] > peak) peak = values[i];
      var dd = peak > 0 ? ((peak - values[i]) / peak) * 100 : 0;
      if (dd > maxDd) maxDd = dd;
    }
    return maxDd;
  }

  function runMacroScenario(scenarioId, initialCapital, optionStrategyChoice) {
    var meta = MACRO_SCENARIOS[scenarioId] || MACRO_SCENARIOS.bull;
    var cap = Math.max(1000, Number(initialCapital) || 300000);
    var totalDays = 60;
    var optMode = optionStrategyChoice === 'put' ? 'put' : 'call';

    var baseYield = 4.0;
    var couponRate = 4.0;
    var bondYears = 20;
    var bondInitial = bondPricing({ faceValue: 1000, couponRate: couponRate, marketYield: baseYield, years: bondYears }).price;

    var S0 = 100;
    var bsInit = blackScholes({ S: S0, K: S0, T: totalDays / 365, r: 0.03, sigma: meta.ivStart, type: optMode });
    var optContractsValue = cap / bsInit.price; // full capital deployed in option premium for clear payoff contrast

    var stocks = [];
    var futures = [];
    var options = [];
    var bonds = [];
    var stockIndices = [];
    var yields = [];
    var liquidatedDay = null;
    var futuresLockedValue = null;

    for (var day = 0; day <= totalDays; day++) {
      var p = day / totalDays;
      var trend;
      if (meta.shockDip) {
        // Sharp front-loaded crash peaking around day 33 then partial bounce to stockEnd
        var dipDepth = meta.stockEnd - 0.05;
        var dropShape = Math.sin(Math.min(1, p / 0.55) * Math.PI * 0.5);
        var rebound = p > 0.55 ? ((p - 0.55) / 0.45) * (meta.stockEnd - dipDepth) : 0;
        trend = dipDepth * dropShape + rebound;
      } else {
        trend = meta.stockEnd * p;
      }
      var wave = Math.sin(p * Math.PI * 6) * meta.wobble * (1 - 0.35 * p);
      if (day === 0 || day === totalDays) wave = day === 0 ? 0 : 0;
      var spotMult = Math.max(0.4, 1 + trend + wave);
      var S = S0 * spotMult;
      stockIndices.push(S);

      var yNow = Math.max(1.0, baseYield + meta.yieldDelta * p + Math.sin(p * Math.PI * 4) * 0.08 * (day === 0 || day === totalDays ? 0 : 1));
      yields.push(yNow);

      // 1. Spot Stocks (1x)
      stocks.push(cap * spotMult);

      // 2. 5x Leveraged Futures (auto liquidation at 25% remaining equity)
      if (futuresLockedValue !== null) {
        futures.push(futuresLockedValue);
      } else {
        var futEq = cap * (1 + 5 * (spotMult - 1));
        if (futEq <= cap * 0.25 && day > 0) {
          liquidatedDay = day;
          futuresLockedValue = Math.max(0, cap * 0.25);
          futures.push(futuresLockedValue);
        } else {
          futures.push(Math.max(0, futEq));
        }
      }

      // 3. Options (60-day ATM Call or Put)
      var Tleft = Math.max(0, (totalDays - day) / 365);
      var sigmaNow = meta.ivStart + (meta.ivEnd - meta.ivStart) * p;
      var bsNow = blackScholes({ S: S, K: S0, T: Tleft, r: 0.03, sigma: sigmaNow, type: optMode });
      options.push(optContractsValue * bsNow.price);

      // 4. 20Y Bond (price change + accrued coupon)
      var bNow = bondPricing({ faceValue: 1000, couponRate: couponRate, marketYield: yNow, years: bondYears }).price;
      var accrued = cap * (couponRate / 100) * (day / 365);
      bonds.push(cap * (bNow / bondInitial) + accrued);
    }

    function summarize(arr) {
      var fin = arr[arr.length - 1];
      return {
        finalValue: fin,
        returnPct: ((fin / cap) - 1) * 100,
        maxDrawdownPct: calcMaxDrawdown(arr)
      };
    }

    return {
      meta: meta,
      totalDays: totalDays,
      initialCapital: cap,
      optionMode: optMode,
      liquidatedDay: liquidatedDay,
      stockIndices: stockIndices,
      yields: yields,
      series: {
        stocks: stocks,
        futures: futures,
        options: options,
        bonds: bonds
      },
      metrics: {
        stocks: summarize(stocks),
        futures: summarize(futures),
        options: summarize(options),
        bonds: summarize(bonds)
      }
    };
  }

  var FinanceMath = {
    clamp: clamp,
    simulateCompound: simulateCompound,
    evaluateValuation: evaluateValuation,
    simulateFutures: simulateFutures,
    normalPDF: normalPDF,
    normalCDF: normalCDF,
    blackScholes: blackScholes,
    evaluateOptionStrategy: evaluateOptionStrategy,
    bondPricing: bondPricing,
    MACRO_SCENARIOS: MACRO_SCENARIOS,
    runMacroScenario: runMacroScenario
  };

  root.FinanceMath = FinanceMath;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = FinanceMath;
  }
})(typeof window !== 'undefined' ? window : globalThis);
