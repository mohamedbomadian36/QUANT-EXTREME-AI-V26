// Local robot logic test: extracts pure functions from app.js. Run: node worker/test/test-robot.mjs
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../app.js', import.meta.url), 'utf8');
// V124: changelog/academy/glossary/FR-ES-DE data lives in the lazy chunk.
const chunk124 = readFileSync(new URL('../../chunks/data124.js', import.meta.url), 'utf8');
globalThis.window = globalThis;
eval(chunk124);
const grab = (name) => {
  const start = src.indexOf(`function ${name}(`);
  if (start < 0) throw new Error('missing ' + name);
  let depth = 0, i = src.indexOf('{', src.indexOf(')', start));
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    if (src[j] === '}' && --depth === 0) return src.slice(start, j + 1);
  }
  throw new Error('unbalanced ' + name);
};
const code = src.slice(src.indexOf('const FUND_STRATEGIES107'),src.indexOf('function defaultV107')) + "const SYMBOLS=['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','DOGEUSDT','SHIBUSDT'];const AGENT_IDS110=['trend','meanrev','momentum','volguard','liquidity','sentiment','risk','contrarian'];const TOOL_IDS110=['price_lookup','indicator_rsi','position_size','risk_check','sentiment_scan','memory_recall'];const TIMEFRAMES121=['1m','5m','15m','30m','1h','2h','4h','6h','12h','1d','3d','1w','1M'];const TF_MS121={'1m':6e4,'5m':3e5,'15m':9e5,'30m':18e5,'1h':36e5,'2h':72e5,'4h':144e5,'6h':216e5,'12h':432e5,'1d':864e5,'3d':2592e5,'1w':6048e5,'1M':2592e6};" + ['ema','emaSeries','rsi','macd','macdHist131','atrPctFromCloses131','signalScore131','signalForCandles','effectiveStops131','consecutiveLosses131','robotDecision','backtestValidation131','computeStats','runBacktest','priceAlertTriggered','clampScore','aiAnalysis','parseTags','csvCell','tradesToCsv','positionSize','tradeDayKey','dailyPnl','dailyLossGuardTriggered','mtfConsensus','allocationSlices','perCoinPnl','portfolioAnalytics122','sanitizeEmailPrefs123','initialView129','digestHourUi127','browserNotifState127','shouldBrowserNotify127','sanitizeUiSettings126','quantData124','prioritySymbols124','tickRenderPlan124','chunkNeededForView124','alertStatus123','alertDistancePct123','filterAlerts123','alertSummary123','csvSafe122','positionsCsv122','portfolioAnalyticsCsv122','parseMiniTicker','parseKline','parseAggTrade','parseDepth','mergeKline','backoffDelay','priceDirection','liveStreamUrl','fmtCompactUsd','fmtSupply','cmcMetaLine','tradeTs','sortByTimeDesc','relativeTime','fmtTimestamp','parseRobotLogEntry','marketSessionAt','trendDetection','entryConfirmation','aiConfidenceScore','smartEntry','scanMarket','leveragePnl','liquidationPrice','cooldownRemaining','positionAmount','journalAnalysis','backtestMetrics','backtestMetrics','atr','adx','bollingerBands','volumeMomentum','marketRegime','drawdownPct','robotTradesToday','riskGateReason','strategyRiskRating','sessionFromStorage','defaultEnsembleWeights','normalizeEnsembleWeights','indicatorVotes','ensembleSignal','learnEnsembleWeights','optimizeStrategy','correlationMatrix','heatBucket','portfolioHeatmap','marketHeatmap','whaleTradeAlert','volumeSpike','qexAwards','nftHash','nftRarity','nftMintCost','nftTraits','nftSvg','punkzCatSvg133','punkzPreviewIds133','punkzPreviewHtml133','nftPickMint','roadmapProgress','isArabicText','aiChatAnswer','indicatorValue','evaluateStrategyBlocks','testStrategyBlocks','socialFeedFromLeaderboard','computeAchievements','drawingMeasure','paperAccountSnapshot','freshPaperSnapshot','switchPaperAccount','gridLevels','gridBotStep','dcaBotStep','arbitrageScanner','optionPrice','optionMark','futuresLiquidationPrice','futuresPnl','fundingPayment','futuresStep','taxReport','taxReportCsv','defaultV68','defaultV69','rebalancePlan','applyRebalance','stakingReward','lendingInterest','lendingHealth','nftMarketFee','nftMarketBuy','nftMarketSell','simulatedNftListings','tournamentDefs','tournamentScore','tournamentRank','makeApiKeyRecord','webhookLogEntry','defaultV70','validHexColor','themePreset','sanitizeCustomTheme','portfolioAdvisor','headlineSentiment','onchainSimulated','competitionEndsAt','competitionStandings','installGuideSteps','shortcutMap','defaultV71','advOrderValidate','advOrderStep','marginLiqPrice','marginPnl','marginStep','predictionYesPrice','predictionResolve','launchpadProjects','launchpadVesting','referralCodeFor','referralTier','securityScore','shortcutMap','defaultV72','logReturns','forecastBands','volatilityIndex','simHash','simUnit','liquidationHeatmap','fundingRateSim','openInterestSim','whaleWalletsSim','defaultV73','reportEscape','copyTraderProfile','backtestReportModel','backtestReportHtml','snapshotModel','performanceReport','performanceReportCsv','goalProgress','compoundGrowth','defaultV74','academyLessons','academyProgress','quizScore','glossaryTerms','glossarySearch','scenarioSeries','scenarioReplay','riskCalcSuite','fxRates','currencyConvert','marketSessionsAt','defaultV75','commandCatalog','commandFilter','notificationPush','notificationUnread','notificationMarkRead','watchlistToggle','watchlistCreate','watchlistDelete','screenerRun','calendarEventsSimulated','calendarFilter','portfolioExportModel','portfolioImportParse','defaultV76','cleanOhlc76','multiChartModel','depthChartModel','tapeSpeedModel','footprintCandles','profileBins76','valueArea76','volumeProfile','marketProfile','defaultV77','swingPoints','slopePct77','detectChartPatterns','supportResistance','fibonacciLevels','originPoint77','elliottWaveCount','harmonicPatterns','candlestickPatterns','patternScanner','defaultV78','clamp78','rng78','mean78','stdev78','percentile78','rows78','logReturns78','emaSeries78','rsiSeries78','nnFeatureNames78','nnFeatures78','nnDataset78','predictNeuralNet78','trainNeuralNet78','sanitizeGenome78','genomeFitness78','randomGenome78','evolveGenetic78','monteCarlo78','walkForward78','regimeSwitching78','kellyFromStats78','kellyPortfolio78','defaultV79','clamp79','defiChains79','defiTokens79','defiPools79','tokenPrice79','sanitizeV79','defiWalletValue79','farmReward79','defiDashboard79','defiDeposit79','defiClaim79','defiWithdraw79','bridgeQuote79','executeBridge79','ammQuote79','dexSwapQuote79','executeDexSwap79','nftFairValue79','nftSniper79','gasTracker79','simWalletConnect79','simSignMessage79','defaultV80','clamp80','dayKey80','tradeTs80','habitDefs80','sanitizeV80','allHabits80','habitToggle80','habitStats80','coachDailyReview80','journalInsights80','performanceAttribution80','benchmarkVsBtc80','sanitizeExport80','exportAllData80','exportAllCsv80','defaultV81','sanitizeV81','offlineState81','bottomNavItems81','lazyPlan81','faqItems81','faqSearch81','a11yClasses81','cleanOhlc82','sma82','midPrice82','ichimoku82','vwap82','atrSeries82','supertrend82','parabolicSar82','stochastic82','cci82','williamsR82','obv82','bollingerSeries82','advancedIndicators82','overlayDefs82','defaultV82','sanitizeV82','oscillatorSeries82','defaultV83','round83','median83','cleanBook83','orderFlowImbalance83','tradeDelta83','deltaDivergence83','spreadSnapshot83','appendSpreadHistory83','spreadHistoryStats83','estimateSlippage83','executionSnapshot83','executionQuality83','executionReportCsv83','sanitizeV83','defaultV84','round84','mean84','stdev84','cleanOhlc84','swingPoints84','marketStructure84','orderBlocks84','fairValueGaps84','liquidityPools84','premiumDiscount84','smcSummary84','wyckoffPhase84','auctionProfile84','ols84','pairsStats84','pairsScanner84','pairsSim84','rsi84','atr84','meanReversionScan84','breakoutScan84','sanitizeV84','defaultV85','round85','normPdf85','normCdf85','bsGreeks85','smileIv85','volatilitySmile85','greeksChain85','impliedVol85','legPayoff85','payoffCurve85','strategySummary85','makeLeg85','straddle85','strangle85','ironCondor85','deltaHedge85','deltaHedgeSim85','sanitizeV85','defaultV86','round86','clamp86','mean86','stdev86','quantile86','normInv86','closes86','returnsMatrix86','covariance86','normalizeWeights86','matVec86','transpose86','matMul86','invert86','portfolioStats86','varCvar86','portfolioRisk86','stressScenarios86','factorAnalysis86','projectCappedSimplex86','optimizeWeights86','efficientFrontier86','riskParity86','blackLitterman86','sanitizeV86','defaultV87','round87','clamp87','mean87','stdev87','rows87','closes87','objective87','pearson87','strategyVariants87','strategyMatrix87','walkForwardVisual87','parameterHeatmap87','overfitting87','tradeClusters87','seasonality87','sanitizeV87','defaultV88','round88','clamp88','hash88','rng88','simSeries88','summarizeNews88','earningsCalendar88','scenarioAdj88','regionBase88','macroDashboard88','centralBanks88','inflationTracker88','yieldCurve88','sanitizeV88','defaultV89','round89','clamp89','hash89','rng89','platforms89','memeTickers89','sentimentLabel89','socialSentiment89','influencerTracker89','memeRisk89','memeScanner89','airdropTracker89','presaleScanner89','rugDetector89','rugInputFromMeme89','sanitizeV89','defaultV90','round90','clamp90','wealthProfiles90','autoRebalancer90','taxLossHarvesting90','dividendTracker90','bondLadder90','realEstateSim90','retirementPlanner90','wealthModel90','sanitizeV90','defaultV91','round91','clamp91','hash91','rng91','dayKey91','gameSymbols91','tradingGameMove91','tradingGamePlay91','predictionBattle91','challengeDefs91','dailyChallenges91','spinSegments91','spinWheel91','treasurePositions91','treasureDig91','seasonFor91','seasonReward91','seasonBoard91','sanitizeV91','gameModel91','defaultV92','round92','clamp92','hash92','rng92','dayKey92','avatarStyles92','avatarGenerate92','avatarSvg92','rarityRank92','rarityName92','nftFusion92','nftStakeApy92','nftStakeReward92','collectionFloor92','traitRarity92','traitExplorer92','mintCalendar92','sanitizeV92','nftLabModel92','clamp93','round93','hash93','defaultV93','voiceCommand93','dailyReport93','metricCompare93','smartAlertEval93','smartAlertDue93','automationEval93','webhookPayload93','webhookSimulate93','telegramCommand93','sanitizeV93','clamp94','round94','hash94','defaultV94','langMeta94','nextLang94','timezoneList94','sanitizeV94','convertDisplay94','formatDisplay94','formatInZone94','refreshPlan94','backupSlot94','backupSlots94','defaultV95','sanitizeV95','changelog95','filterChangelog95','auditSummary95','bundleReport95','seoCheck95','viewList96','defaultV96','layoutPreset96','sanitizeV96','toggleFavorite96','recentViews96','saveLayout96','buildSearchIndex96','smartSearch96','activityTimeline96','shortcutCatalog96','copilotReply96','defaultV97','sanitizeV97','tvRotation97','tvLayout97','presentationNext97','presentationSlides97','screenshotModel97','embedUrl97','embedCode97','apiEndpoints97','apiPlayground97','developerDocs97','docsSearch97','defaultV98','sanitizeV98','securityAudit98','privacyCenter98','terms98','consentModel98','deletionLifecycle98','statusModel98','launchChecklistItems99','launchChecklist99','marketingKit99','socialShareCard99','pressKit99','onboardingTour99','feedback99','feedbackSummary99','defaultV99','sanitizeV99','celebrationStats100','featureIndex100','qaItems100','qaReport100','qaReportMarkdown100','deploymentGuide100','maintenancePlan100','futureRoadmap100','finalePackMarkdown100','defaultV100','sanitizeV100','clamp101','round101','defaultV101','sanitizeV101','rng101','seedSequence101','seedFingerprint101','noteSearch101','hypothesisMetric101','hypothesisTest101','experimentRank101','dataQuality101','researchStats101','researchReport101','clamp102','round102','hash102','isHash102','genesisHash102','defaultV102','sanitizeV102','normalizeTrade102','canonicalBlock102','buildChain102','verifyChain102','chainStats102','makeAnchor102','tamperCheck102','proof102','verifyProof102','proofMarkdown102','certificate102','certMarkdown102','auditFilter102','publicProfile102','defaultV103','sanitizeV103','onboardingSteps103','onboardingProgress103','onboardingTransition103','onboardingApply103','emptyStateCatalog103','emptyStateFor103','skeletonRows103','skeletonHtml103','toastModel103','pruneToasts103','confirmModel103','snapshot103','restoreSnapshot103','historyPush103','historyUndo103','historyRedo103','clamp104','round104','rng104','defaultV104','sanitizeV104','agentMarket104','orderBook104','amm104','liquidationCascade104','flashCrash104','whaleSim104','simHeadline104','runRecord104','clamp105','round105','rng105','defaultV105','sanitizeV105','signalProviders105','signalFeed105','subscribeSignal105','strategyNft105','mintStrategyNft105','copyRobots105','copyRobot105','signalReturn105','resolveSignal105','signalAccuracy105','premiumTiers105','tierActive105','buyTier105','creditPacks105','buyCredits105','spendCredits105','claimCredits105','creditLedgerEntry105','clamp106','round106','rng106','defaultV106','sanitizeV106','floorZones106','moveAvatar106','vrSession106','chart3d106','avatarTrader106','gainXp106','virtualOffice106','spatialLayout106','clamp107','round107','rng107','defaultV107','sanitizeV107','hedgeFundSim107','fundManager107','investorDashboard107','subscribe107','redeem107','navCalculator107','performanceFees107','fundReport107','clamp108','round108','rng108','defaultV108','sanitizeV108','exchangePairs108','centralExchange108','orderBook108','matchingEngine108','marketMaker108','listingSimulator108','ieoLaunchpad108','qexUtility108','clamp109','round109','rng109','hash109','address109','defaultV109','sanitizeV109','explorer109','explorerSearch109','txPool109','addTx109','blockProducer109','contractTemplates109','smartContract109','callContract109','tokenFactory109','consensus109','clamp110','round110','rng110','agentRoster110','defaultV110','sanitizeV110','market110','swarmSignal110','debate110','agentLeaderboard110','agentMemory110','agentTools110','agentTool110','guardrails110','swarmTrade110','clamp111','round111','rng111','defaultV111','sanitizeV111','gateMatrix111','applyGate111','quantumState111','measure111','bloch111','entanglement111','qrng111','quboCost111','qaoa111','qubitRebalance111','quantumRisk111','renderPlan115','savePlan115','validTimeframe121','candleCacheKey121','candleCacheFresh121','chartTimeLabel121','cumulativeDepth121','bookStats121','focusTrapIndex125','sidebarHidden125','paletteOptionId125','chartKeyIndex125'].map(grab).join('\n');
const { signalForCandles, signalScore131, effectiveStops131, consecutiveLosses131, backtestValidation131, rsi, robotDecision, emaSeries, computeStats, runBacktest, priceAlertTriggered, aiAnalysis, parseTags, tradesToCsv, positionSize, dailyPnl, dailyLossGuardTriggered, mtfConsensus, allocationSlices, perCoinPnl, portfolioAnalytics122, sanitizeEmailPrefs123, initialView129, digestHourUi127, browserNotifState127, shouldBrowserNotify127, sanitizeUiSettings126, quantData124, prioritySymbols124, tickRenderPlan124, chunkNeededForView124, alertStatus123, alertDistancePct123, filterAlerts123, alertSummary123, csvSafe122, positionsCsv122, portfolioAnalyticsCsv122, parseMiniTicker, parseKline, parseAggTrade, parseDepth, mergeKline, backoffDelay, priceDirection, liveStreamUrl, fmtCompactUsd, fmtSupply, cmcMetaLine, tradeTs, sortByTimeDesc, relativeTime, fmtTimestamp, parseRobotLogEntry, marketSessionAt, trendDetection, entryConfirmation, aiConfidenceScore, smartEntry, scanMarket, leveragePnl, liquidationPrice, cooldownRemaining, positionAmount, journalAnalysis, backtestMetrics, atr, adx, bollingerBands, volumeMomentum, marketRegime, drawdownPct, robotTradesToday, riskGateReason, strategyRiskRating, sessionFromStorage, defaultEnsembleWeights, normalizeEnsembleWeights, indicatorVotes, ensembleSignal, learnEnsembleWeights, optimizeStrategy, correlationMatrix, heatBucket, portfolioHeatmap, marketHeatmap, whaleTradeAlert, volumeSpike, qexAwards, nftHash, nftRarity, nftMintCost, nftTraits, nftSvg, punkzCatSvg133, punkzPreviewIds133, punkzPreviewHtml133, nftPickMint, roadmapProgress, isArabicText, aiChatAnswer, indicatorValue, evaluateStrategyBlocks, testStrategyBlocks, socialFeedFromLeaderboard, computeAchievements, drawingMeasure, paperAccountSnapshot, freshPaperSnapshot, switchPaperAccount, gridLevels, gridBotStep, dcaBotStep, arbitrageScanner, optionPrice, optionMark, futuresLiquidationPrice, futuresPnl, fundingPayment, futuresStep, taxReport, taxReportCsv, defaultV68, defaultV69, rebalancePlan, applyRebalance, stakingReward, lendingInterest, lendingHealth, nftMarketFee, nftMarketBuy, nftMarketSell, simulatedNftListings, tournamentDefs, tournamentScore, tournamentRank, makeApiKeyRecord, webhookLogEntry, defaultV70, validHexColor, themePreset, sanitizeCustomTheme, portfolioAdvisor, headlineSentiment, onchainSimulated, competitionEndsAt, competitionStandings, installGuideSteps, shortcutMap, defaultV71, advOrderValidate, advOrderStep, marginLiqPrice, marginPnl, marginStep, predictionYesPrice, predictionResolve, launchpadProjects, launchpadVesting, referralCodeFor, referralTier, securityScore, defaultV72, logReturns, forecastBands, volatilityIndex, liquidationHeatmap, fundingRateSim, openInterestSim, whaleWalletsSim, defaultV73, reportEscape, copyTraderProfile, backtestReportModel, backtestReportHtml, snapshotModel, performanceReport, performanceReportCsv, goalProgress, compoundGrowth, defaultV74, academyLessons, academyProgress, quizScore, glossaryTerms, glossarySearch, scenarioSeries, scenarioReplay, riskCalcSuite, fxRates, currencyConvert, marketSessionsAt, defaultV75, commandCatalog, commandFilter, notificationPush, notificationUnread, notificationMarkRead, watchlistToggle, watchlistCreate, watchlistDelete, screenerRun, calendarEventsSimulated, calendarFilter, portfolioExportModel, portfolioImportParse, defaultV76, multiChartModel, depthChartModel, tapeSpeedModel, footprintCandles, volumeProfile, marketProfile, defaultV77, swingPoints, detectChartPatterns, supportResistance, fibonacciLevels, elliottWaveCount, harmonicPatterns, candlestickPatterns, patternScanner, defaultV78, clamp78, rng78, mean78, stdev78, percentile78, rows78, logReturns78, emaSeries78, rsiSeries78, nnFeatureNames78, nnFeatures78, nnDataset78, predictNeuralNet78, trainNeuralNet78, sanitizeGenome78, genomeFitness78, randomGenome78, evolveGenetic78, monteCarlo78, walkForward78, regimeSwitching78, kellyFromStats78, kellyPortfolio78, defaultV79, clamp79, defiChains79, defiTokens79, defiPools79, tokenPrice79, sanitizeV79, defiWalletValue79, farmReward79, defiDashboard79, defiDeposit79, defiClaim79, defiWithdraw79, bridgeQuote79, executeBridge79, ammQuote79, dexSwapQuote79, executeDexSwap79, nftFairValue79, nftSniper79, gasTracker79, simWalletConnect79, simSignMessage79, defaultV80, clamp80, dayKey80, habitDefs80, sanitizeV80, allHabits80, habitToggle80, habitStats80, coachDailyReview80, journalInsights80, performanceAttribution80, benchmarkVsBtc80, sanitizeExport80, exportAllData80, exportAllCsv80, defaultV81, sanitizeV81, offlineState81, bottomNavItems81, lazyPlan81, faqItems81, faqSearch81, a11yClasses81, cleanOhlc82,sma82,midPrice82,ichimoku82,vwap82,atrSeries82,supertrend82,parabolicSar82,stochastic82,cci82,williamsR82,obv82,bollingerSeries82,advancedIndicators82,overlayDefs82,defaultV82,sanitizeV82,oscillatorSeries82,defaultV83,round83,median83,cleanBook83,orderFlowImbalance83,tradeDelta83,deltaDivergence83,spreadSnapshot83,appendSpreadHistory83,spreadHistoryStats83,estimateSlippage83,executionSnapshot83,executionQuality83,executionReportCsv83,sanitizeV83,defaultV84,round84,mean84,stdev84,cleanOhlc84,swingPoints84,marketStructure84,orderBlocks84,fairValueGaps84,liquidityPools84,premiumDiscount84,smcSummary84,wyckoffPhase84,auctionProfile84,ols84,pairsStats84,pairsScanner84,pairsSim84,rsi84,atr84,meanReversionScan84,breakoutScan84,sanitizeV84,defaultV85,round85,normPdf85,normCdf85,bsGreeks85,smileIv85,volatilitySmile85,greeksChain85,impliedVol85,legPayoff85,payoffCurve85,strategySummary85,makeLeg85,straddle85,strangle85,ironCondor85,deltaHedge85,deltaHedgeSim85,sanitizeV85,defaultV86,round86,clamp86,mean86,stdev86,quantile86,normInv86,closes86,returnsMatrix86,covariance86,normalizeWeights86,matVec86,transpose86,matMul86,invert86,portfolioStats86,varCvar86,portfolioRisk86,stressScenarios86,factorAnalysis86,projectCappedSimplex86,optimizeWeights86,efficientFrontier86,riskParity86,blackLitterman86,sanitizeV86,defaultV87,round87,clamp87,mean87,stdev87,rows87,closes87,objective87,pearson87,strategyVariants87,strategyMatrix87,walkForwardVisual87,parameterHeatmap87,overfitting87,tradeClusters87,seasonality87,sanitizeV87,defaultV88,round88,clamp88,hash88,rng88,simSeries88,summarizeNews88,earningsCalendar88,scenarioAdj88,regionBase88,macroDashboard88,centralBanks88,inflationTracker88,yieldCurve88,sanitizeV88,defaultV89,round89,clamp89,hash89,rng89,platforms89,memeTickers89,sentimentLabel89,socialSentiment89,influencerTracker89,memeRisk89,memeScanner89,airdropTracker89,presaleScanner89,rugDetector89,rugInputFromMeme89,sanitizeV89,defaultV90,round90,clamp90,wealthProfiles90,autoRebalancer90,taxLossHarvesting90,dividendTracker90,bondLadder90,realEstateSim90,retirementPlanner90,wealthModel90,sanitizeV90,defaultV91,round91,clamp91,hash91,rng91,dayKey91,gameSymbols91,tradingGameMove91,tradingGamePlay91,predictionBattle91,challengeDefs91,dailyChallenges91,spinSegments91,spinWheel91,treasurePositions91,treasureDig91,seasonFor91,seasonReward91,seasonBoard91,sanitizeV91,gameModel91,defaultV92,round92,clamp92,hash92,rng92,dayKey92,avatarStyles92,avatarGenerate92,avatarSvg92,rarityRank92,rarityName92,nftFusion92,nftStakeApy92,nftStakeReward92,collectionFloor92,traitRarity92,traitExplorer92,mintCalendar92,sanitizeV92,nftLabModel92, clamp93, round93, hash93, defaultV93, voiceCommand93, dailyReport93, metricCompare93, smartAlertEval93, smartAlertDue93, automationEval93, webhookPayload93, webhookSimulate93, telegramCommand93, sanitizeV93, clamp94, round94, hash94, defaultV94, langMeta94, nextLang94, timezoneList94, sanitizeV94, convertDisplay94, formatDisplay94, formatInZone94, refreshPlan94, backupSlot94, backupSlots94, defaultV95, sanitizeV95, changelog95, filterChangelog95, auditSummary95, bundleReport95, seoCheck95, viewList96, defaultV96, layoutPreset96, sanitizeV96, toggleFavorite96, recentViews96, saveLayout96, buildSearchIndex96, smartSearch96, activityTimeline96, shortcutCatalog96, copilotReply96, defaultV97, sanitizeV97, tvRotation97, tvLayout97, presentationNext97, presentationSlides97, screenshotModel97, embedUrl97, embedCode97, apiEndpoints97, apiPlayground97, developerDocs97, docsSearch97, defaultV98,sanitizeV98,securityAudit98,privacyCenter98,terms98,consentModel98,deletionLifecycle98,statusModel98,launchChecklistItems99,launchChecklist99,marketingKit99,socialShareCard99,pressKit99,onboardingTour99,feedback99,feedbackSummary99,defaultV99,sanitizeV99,celebrationStats100,featureIndex100,qaItems100,qaReport100,qaReportMarkdown100,deploymentGuide100,maintenancePlan100,futureRoadmap100,finalePackMarkdown100,defaultV100,sanitizeV100,clamp101,round101,defaultV101,sanitizeV101,rng101,seedSequence101,seedFingerprint101,noteSearch101,hypothesisMetric101,hypothesisTest101,experimentRank101,dataQuality101,researchStats101,researchReport101,clamp102,round102,hash102,isHash102,genesisHash102,defaultV102,sanitizeV102,normalizeTrade102,canonicalBlock102,buildChain102,verifyChain102,chainStats102,makeAnchor102,tamperCheck102,proof102,verifyProof102,proofMarkdown102,certificate102,certMarkdown102,auditFilter102,publicProfile102,defaultV103,sanitizeV103,onboardingSteps103,onboardingProgress103,onboardingTransition103,onboardingApply103,emptyStateCatalog103,emptyStateFor103,skeletonRows103,skeletonHtml103,toastModel103,pruneToasts103,confirmModel103,snapshot103,restoreSnapshot103,historyPush103,historyUndo103,historyRedo103,clamp104,round104,rng104,defaultV104,sanitizeV104,agentMarket104,orderBook104,amm104,liquidationCascade104,flashCrash104,whaleSim104,simHeadline104,runRecord104,clamp105,round105,rng105,defaultV105,sanitizeV105,signalProviders105,signalFeed105,subscribeSignal105,strategyNft105,mintStrategyNft105,copyRobots105,copyRobot105,signalReturn105,resolveSignal105,signalAccuracy105,premiumTiers105,tierActive105,buyTier105,creditPacks105,buyCredits105,spendCredits105,claimCredits105,creditLedgerEntry105,clamp106,round106,rng106,defaultV106,sanitizeV106,floorZones106,moveAvatar106,vrSession106,chart3d106,avatarTrader106,gainXp106,virtualOffice106,spatialLayout106,clamp107,round107,rng107,defaultV107,sanitizeV107,hedgeFundSim107,fundManager107,investorDashboard107,subscribe107,redeem107,navCalculator107,performanceFees107,fundReport107,clamp108,round108,rng108,defaultV108,sanitizeV108,exchangePairs108,centralExchange108,orderBook108,matchingEngine108,marketMaker108,listingSimulator108,ieoLaunchpad108,qexUtility108,clamp109,round109,rng109,hash109,address109,defaultV109,sanitizeV109,explorer109,explorerSearch109,txPool109,addTx109,blockProducer109,contractTemplates109,smartContract109,callContract109,tokenFactory109,consensus109,clamp110,round110,rng110,agentRoster110,defaultV110,sanitizeV110,market110,swarmSignal110,debate110,agentLeaderboard110,agentMemory110,agentTools110,agentTool110,guardrails110,swarmTrade110, clamp111, round111, rng111, defaultV111, sanitizeV111, gateMatrix111, applyGate111, quantumState111, measure111, bloch111, entanglement111, qrng111, quboCost111, qaoa111, qubitRebalance111, quantumRisk111, renderPlan115, savePlan115, validTimeframe121, candleCacheKey121, candleCacheFresh121, chartTimeLabel121, cumulativeDepth121, bookStats121, focusTrapIndex125, sidebarHidden125, paletteOptionId125, chartKeyIndex125} = new Function(code + '; return {signalScore131, effectiveStops131, consecutiveLosses131, backtestValidation131, rsi, backtestMetrics, atr, adx, bollingerBands, volumeMomentum, marketRegime, drawdownPct, robotTradesToday, riskGateReason, strategyRiskRating, sessionFromStorage, tradeTs, sortByTimeDesc, relativeTime, fmtTimestamp, parseRobotLogEntry, marketSessionAt, signalForCandles, robotDecision, emaSeries, computeStats, runBacktest, priceAlertTriggered, aiAnalysis, parseTags, tradesToCsv, positionSize, dailyPnl, dailyLossGuardTriggered, mtfConsensus, allocationSlices, perCoinPnl, portfolioAnalytics122, sanitizeEmailPrefs123, initialView129, alertStatus123, alertDistancePct123, filterAlerts123, alertSummary123, csvSafe122, positionsCsv122, portfolioAnalyticsCsv122, parseMiniTicker, parseKline, parseAggTrade, parseDepth, mergeKline, backoffDelay, priceDirection, liveStreamUrl, fmtCompactUsd, fmtSupply, cmcMetaLine, trendDetection, entryConfirmation, aiConfidenceScore, smartEntry, scanMarket, leveragePnl, liquidationPrice, cooldownRemaining, positionAmount, journalAnalysis, defaultEnsembleWeights, normalizeEnsembleWeights, indicatorVotes, ensembleSignal, learnEnsembleWeights, optimizeStrategy, correlationMatrix, heatBucket, portfolioHeatmap, marketHeatmap, whaleTradeAlert, volumeSpike, qexAwards, nftHash, nftRarity, nftMintCost, nftTraits, nftSvg, nftPickMint, roadmapProgress, isArabicText, aiChatAnswer, indicatorValue, evaluateStrategyBlocks, testStrategyBlocks, socialFeedFromLeaderboard, computeAchievements, drawingMeasure, paperAccountSnapshot, freshPaperSnapshot, switchPaperAccount, gridLevels, gridBotStep, dcaBotStep, arbitrageScanner, optionPrice, optionMark, futuresLiquidationPrice, futuresPnl, fundingPayment, futuresStep, taxReport, taxReportCsv, defaultV68, defaultV69, rebalancePlan, applyRebalance, stakingReward, lendingInterest, lendingHealth, nftMarketFee, nftMarketBuy, nftMarketSell, simulatedNftListings, tournamentDefs, tournamentScore, tournamentRank, makeApiKeyRecord, webhookLogEntry, defaultV70, validHexColor, themePreset, sanitizeCustomTheme, portfolioAdvisor, headlineSentiment, onchainSimulated, competitionEndsAt, competitionStandings, installGuideSteps, shortcutMap, defaultV71, advOrderValidate, advOrderStep, marginLiqPrice, marginPnl, marginStep, predictionYesPrice, predictionResolve, launchpadProjects, launchpadVesting, referralCodeFor, referralTier, securityScore, defaultV72, logReturns, forecastBands, volatilityIndex, liquidationHeatmap, fundingRateSim, openInterestSim, whaleWalletsSim, defaultV73, reportEscape, copyTraderProfile, backtestReportModel, backtestReportHtml, snapshotModel, performanceReport, performanceReportCsv, goalProgress, compoundGrowth, defaultV74, academyLessons, academyProgress, quizScore, glossaryTerms, glossarySearch, scenarioSeries, scenarioReplay, riskCalcSuite, fxRates, currencyConvert, marketSessionsAt, defaultV75, commandCatalog, commandFilter, notificationPush, notificationUnread, notificationMarkRead, watchlistToggle, watchlistCreate, watchlistDelete, screenerRun, calendarEventsSimulated, calendarFilter, portfolioExportModel, portfolioImportParse, defaultV76, multiChartModel, depthChartModel, tapeSpeedModel, footprintCandles, volumeProfile, marketProfile, defaultV77, swingPoints, detectChartPatterns, supportResistance, fibonacciLevels, elliottWaveCount, harmonicPatterns, candlestickPatterns, patternScanner, defaultV78, clamp78, rng78, mean78, stdev78, percentile78, rows78, logReturns78, emaSeries78, rsiSeries78, nnFeatureNames78, nnFeatures78, nnDataset78, predictNeuralNet78, trainNeuralNet78, sanitizeGenome78, genomeFitness78, randomGenome78, evolveGenetic78, monteCarlo78, walkForward78, regimeSwitching78, kellyFromStats78, kellyPortfolio78, defaultV79, clamp79, defiChains79, defiTokens79, defiPools79, tokenPrice79, sanitizeV79, defiWalletValue79, farmReward79, defiDashboard79, defiDeposit79, defiClaim79, defiWithdraw79, bridgeQuote79, executeBridge79, ammQuote79, dexSwapQuote79, executeDexSwap79, nftFairValue79, nftSniper79, gasTracker79, simWalletConnect79, simSignMessage79, defaultV80, clamp80, dayKey80, habitDefs80, sanitizeV80, allHabits80, habitToggle80, habitStats80, coachDailyReview80, journalInsights80, performanceAttribution80, benchmarkVsBtc80, sanitizeExport80, exportAllData80, exportAllCsv80, defaultV81, sanitizeV81, offlineState81, bottomNavItems81, lazyPlan81, faqItems81, faqSearch81, a11yClasses81, cleanOhlc82,sma82,midPrice82,ichimoku82,vwap82,atrSeries82,supertrend82,parabolicSar82,stochastic82,cci82,williamsR82,obv82,bollingerSeries82,advancedIndicators82,overlayDefs82,defaultV82,sanitizeV82,oscillatorSeries82,defaultV83,round83,median83,cleanBook83,orderFlowImbalance83,tradeDelta83,deltaDivergence83,spreadSnapshot83,appendSpreadHistory83,spreadHistoryStats83,estimateSlippage83,executionSnapshot83,executionQuality83,executionReportCsv83,sanitizeV83,defaultV84,round84,mean84,stdev84,cleanOhlc84,swingPoints84,marketStructure84,orderBlocks84,fairValueGaps84,liquidityPools84,premiumDiscount84,smcSummary84,wyckoffPhase84,auctionProfile84,ols84,pairsStats84,pairsScanner84,pairsSim84,rsi84,atr84,meanReversionScan84,breakoutScan84,sanitizeV84,defaultV85,round85,normPdf85,normCdf85,bsGreeks85,smileIv85,volatilitySmile85,greeksChain85,impliedVol85,legPayoff85,payoffCurve85,strategySummary85,makeLeg85,straddle85,strangle85,ironCondor85,deltaHedge85,deltaHedgeSim85,sanitizeV85,defaultV86,round86,clamp86,mean86,stdev86,quantile86,normInv86,closes86,returnsMatrix86,covariance86,normalizeWeights86,matVec86,transpose86,matMul86,invert86,portfolioStats86,varCvar86,portfolioRisk86,stressScenarios86,factorAnalysis86,projectCappedSimplex86,optimizeWeights86,efficientFrontier86,riskParity86,blackLitterman86,sanitizeV86,defaultV87,round87,clamp87,mean87,stdev87,rows87,closes87,objective87,pearson87,strategyVariants87,strategyMatrix87,walkForwardVisual87,parameterHeatmap87,overfitting87,tradeClusters87,seasonality87,sanitizeV87,defaultV88,round88,clamp88,hash88,rng88,simSeries88,summarizeNews88,earningsCalendar88,scenarioAdj88,regionBase88,macroDashboard88,centralBanks88,inflationTracker88,yieldCurve88,sanitizeV88,defaultV89,round89,clamp89,hash89,rng89,platforms89,memeTickers89,sentimentLabel89,socialSentiment89,influencerTracker89,memeRisk89,memeScanner89,airdropTracker89,presaleScanner89,rugDetector89,rugInputFromMeme89,sanitizeV89,defaultV90,round90,clamp90,wealthProfiles90,autoRebalancer90,taxLossHarvesting90,dividendTracker90,bondLadder90,realEstateSim90,retirementPlanner90,wealthModel90,sanitizeV90,defaultV91,round91,clamp91,hash91,rng91,dayKey91,gameSymbols91,tradingGameMove91,tradingGamePlay91,predictionBattle91,challengeDefs91,dailyChallenges91,spinSegments91,spinWheel91,treasurePositions91,treasureDig91,seasonFor91,seasonReward91,seasonBoard91,sanitizeV91,gameModel91,defaultV92,round92,clamp92,hash92,rng92,dayKey92,avatarStyles92,avatarGenerate92,avatarSvg92,rarityRank92,rarityName92,nftFusion92,nftStakeApy92,nftStakeReward92,collectionFloor92,traitRarity92,traitExplorer92,mintCalendar92,sanitizeV92,nftLabModel92,clamp93,round93,hash93,defaultV93,voiceCommand93,dailyReport93,metricCompare93,smartAlertEval93,smartAlertDue93,automationEval93,webhookPayload93,webhookSimulate93,telegramCommand93,sanitizeV93,clamp94,round94,hash94,defaultV94,langMeta94,nextLang94,timezoneList94,sanitizeV94,convertDisplay94,formatDisplay94,formatInZone94,refreshPlan94,backupSlot94,backupSlots94,defaultV95,sanitizeV95,changelog95,filterChangelog95,auditSummary95,bundleReport95,seoCheck95,isArabicText,viewList96,defaultV96,layoutPreset96,sanitizeV96,toggleFavorite96,recentViews96,saveLayout96,buildSearchIndex96,smartSearch96,activityTimeline96,shortcutCatalog96,copilotReply96, defaultV97, sanitizeV97, tvRotation97, tvLayout97, presentationNext97, presentationSlides97, screenshotModel97, embedUrl97, embedCode97, apiEndpoints97, apiPlayground97, developerDocs97, docsSearch97, defaultV98,sanitizeV98,securityAudit98,privacyCenter98,terms98,consentModel98,deletionLifecycle98,statusModel98,launchChecklistItems99,launchChecklist99,marketingKit99,socialShareCard99,pressKit99,onboardingTour99,feedback99,feedbackSummary99,defaultV99,sanitizeV99,celebrationStats100,featureIndex100,qaItems100,qaReport100,qaReportMarkdown100,deploymentGuide100,maintenancePlan100,futureRoadmap100,finalePackMarkdown100,defaultV100,sanitizeV100,clamp101,round101,defaultV101,sanitizeV101,rng101,seedSequence101,seedFingerprint101,noteSearch101,hypothesisMetric101,hypothesisTest101,experimentRank101,dataQuality101,researchStats101,researchReport101,clamp102,round102,hash102,isHash102,genesisHash102,defaultV102,sanitizeV102,normalizeTrade102,canonicalBlock102,buildChain102,verifyChain102,chainStats102,makeAnchor102,tamperCheck102,proof102,verifyProof102,proofMarkdown102,certificate102,certMarkdown102,auditFilter102,publicProfile102,defaultV103,sanitizeV103,onboardingSteps103,onboardingProgress103,onboardingTransition103,onboardingApply103,emptyStateCatalog103,emptyStateFor103,skeletonRows103,skeletonHtml103,toastModel103,pruneToasts103,confirmModel103,snapshot103,restoreSnapshot103,historyPush103,historyUndo103,historyRedo103,clamp104,round104,rng104,defaultV104,sanitizeV104,agentMarket104,orderBook104,amm104,liquidationCascade104,flashCrash104,whaleSim104,simHeadline104,runRecord104,clamp105,round105,rng105,defaultV105,sanitizeV105,signalProviders105,signalFeed105,subscribeSignal105,strategyNft105,mintStrategyNft105,copyRobots105,copyRobot105,signalReturn105,resolveSignal105,signalAccuracy105,premiumTiers105,tierActive105,buyTier105,creditPacks105,buyCredits105,spendCredits105,claimCredits105,creditLedgerEntry105,clamp106,round106,rng106,defaultV106,sanitizeV106,floorZones106,moveAvatar106,vrSession106,chart3d106,avatarTrader106,gainXp106,virtualOffice106,spatialLayout106,clamp107,round107,rng107,defaultV107,sanitizeV107,hedgeFundSim107,fundManager107,investorDashboard107,subscribe107,redeem107,navCalculator107,performanceFees107,fundReport107,clamp108,round108,rng108,defaultV108,sanitizeV108,exchangePairs108,centralExchange108,orderBook108,matchingEngine108,marketMaker108,listingSimulator108,ieoLaunchpad108,qexUtility108,clamp109,round109,rng109,hash109,address109,defaultV109,sanitizeV109,explorer109,explorerSearch109,txPool109,addTx109,blockProducer109,contractTemplates109,smartContract109,callContract109,tokenFactory109,consensus109,clamp110,round110,rng110,agentRoster110,defaultV110,sanitizeV110,market110,swarmSignal110,debate110,agentLeaderboard110,agentMemory110,agentTools110,agentTool110,guardrails110,swarmTrade110, clamp111, round111, rng111, defaultV111, sanitizeV111, gateMatrix111, applyGate111, quantumState111, measure111, bloch111, entanglement111, qrng111, quboCost111, qaoa111, qubitRebalance111, quantumRisk111, renderPlan115, savePlan115, validTimeframe121, candleCacheKey121, candleCacheFresh121, chartTimeLabel121, cumulativeDepth121, bookStats121, focusTrapIndex125, sidebarHidden125, paletteOptionId125, chartKeyIndex125, quantData124, prioritySymbols124, tickRenderPlan124, chunkNeededForView124, sanitizeUiSettings126, digestHourUi127, browserNotifState127, shouldBrowserNotify127, punkzCatSvg133, punkzPreviewIds133, punkzPreviewHtml133};')();
const assert = (c,m)=>{ if(!c){console.error('FAIL:',m);process.exit(1)} console.log('ok -',m); };
const settings = { amount:100, stopLoss:2, takeProfit:4, maxPositions:2, assets:'BOTH' };

// Signal: flat/short data -> HOLD
assert(signalForCandles([1,2,3]) === 'HOLD', 'short data gives HOLD');
// Strong uptrend then dip pattern produces a defined signal string
const up = Array.from({length:80},(_,i)=>100+i*2);
assert(['HOLD','BUY BIAS','SELL BIAS'].includes(signalForCandles(up)), 'signalForCandles returns a valid signal');

// Buy on BUY BIAS with cash and no position
let d = robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings,openPositions:0});
assert(d.action==='BUY' && d.amount===100, 'robot buys amount per trade on BUY BIAS');
// No buy when max positions reached / no cash / already holding
d = robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings,openPositions:2});
assert(d.action==='HOLD', 'robot respects max open positions');
d = robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:50,settings,openPositions:0});
assert(d.action==='HOLD', 'robot does not buy without virtual cash');
// Stop-loss and take-profit sell all
d = robotDecision({signal:'HOLD',price:97,entry:100,units:2,cash:0,settings,openPositions:1});
assert(d.action==='SELL' && d.reason==='stop-loss' && d.amount===194, 'stop-loss sells all at -3% (limit 2%)');
d = robotDecision({signal:'HOLD',price:105,entry:100,units:2,cash:0,settings,openPositions:1});
assert(d.action==='SELL' && d.reason==='take-profit', 'take-profit sells all at +5% (target 4%)');
// Sell signal exits; HOLD does nothing
d = robotDecision({signal:'SELL BIAS',price:101,entry:100,units:1,cash:0,settings,openPositions:1});
assert(d.action==='SELL' && d.reason.includes('sell signal'), 'sell signal exits position');
d = robotDecision({signal:'HOLD',price:101,entry:100,units:1,cash:1000,settings,openPositions:1});
assert(d.action==='HOLD', 'HOLD signal does nothing');

// V27: EMA series for chart overlay
const series = emaSeries(Array.from({length:60},(_,i)=>100+i), 20);
assert(series.length === 60 && series[18] === null && series[59] > series[30], 'emaSeries returns aligned EMA line for chart');
// V27: P/L statistics
let stats = computeStats([
  {side:'BUY',pnl:null},{side:'SELL',pnl:50},{side:'SELL',pnl:-20},{side:'SELL',pnl:30},
], 10100, 10000);
assert(stats.totalPnl === 100 && stats.realizedPnl === 60 && stats.closedTrades === 3 && stats.totalTrades === 4, 'computeStats total/realized P/L + counts');
assert(Math.abs(stats.winRate - 66.666) < 0.01 && stats.best === 50 && stats.worst === -20, 'computeStats win rate + best/worst');
stats = computeStats([], 10000, 10000);
assert(stats.winRate === null && stats.best === null && stats.totalPnl === 0, 'computeStats empty history is safe');
// V28: backtesting on synthetic candles, isolated from live portfolio
const flat = Array.from({length:500}, () => 100);
let bt = runBacktest(flat, settings, 10000);
assert(bt.totalTrades === 0 && bt.finalValue === 10000 && bt.totalPnl === 0 && bt.equity.length === 450, 'backtest flat market: no trades, value unchanged');
// Dip (RSI low) inside uptrend (EMA20>EMA50) then rally: should buy then take-profit/sell
const dip = [];
for (let i=0;i<200;i++) dip.push(100+i*0.5);
for (let i=0;i<30;i++) dip.push(200-i*1.2);
for (let i=0;i<270;i++) dip.push(164+i*0.8);
bt = runBacktest(dip, settings, 10000);
assert(bt.totalTrades >= 1 && bt.equity.length === 450 && Number.isFinite(bt.finalValue), 'backtest trades on dip/rally pattern, equity per candle');
assert(bt.closedTrades <= bt.totalTrades && (bt.winRate === null || (bt.winRate >= 0 && bt.winRate <= 100)), 'backtest win rate sane');
bt = runBacktest([1,2,3], settings, 10000);
assert(bt.totalTrades === 0 && bt.finalValue === 10000, 'backtest short data is safe');
// V28: price alert trigger logic
assert(priceAlertTriggered({condition:'above',price:100,active:true}, 101) === true, 'above alert triggers at/over target');
assert(priceAlertTriggered({condition:'above',price:100,active:true}, 99) === false, 'above alert quiet below target');
assert(priceAlertTriggered({condition:'below',price:100,active:true}, 99) === true, 'below alert triggers under target');
assert(priceAlertTriggered({condition:'below',price:100,active:false}, 99) === false, 'inactive alert never triggers');

// V29: AI multi-indicator analysis
assert(aiAnalysis([1,2,3], []) === null, 'aiAnalysis short data returns null');
const bullCloses = Array.from({length:100},(_,i)=>100+i*1.5+Math.sin(i/5)*2);
const bullVols = Array.from({length:100},(_,i)=>1000+i*30);
let ai = aiAnalysis(bullCloses, bullVols);
assert(ai && ai.score > 0 && ai.components.length === 6 && ai.confidence >= 45 && ai.confidence <= 95, 'aiAnalysis uptrend scores positive with 6 components');
assert(['bullish','neutral'].includes(ai.verdict) && ai.forecast !== 'down-bias', 'aiAnalysis uptrend verdict/forecast not bearish');
const bearCloses = Array.from({length:100},(_,i)=>300-i*1.8+Math.sin(i/5)*2);
ai = aiAnalysis(bearCloses, bullVols);
assert(ai && ai.score < 0 && ['bearish','neutral'].includes(ai.verdict), 'aiAnalysis downtrend scores negative');
assert(ai.components.every(c => c.score >= -100 && c.score <= 100), 'aiAnalysis component scores clamped -100..100');

// V30: journal tags + CSV export
assert(JSON.stringify(parseTags(' Breakout, robot ,BREAKOUT,, scalp ,a,b,c,d')) === JSON.stringify(['Breakout','robot','scalp','a','b']), 'parseTags trims, dedupes case-insensitive, caps at 5');
const csv = tradesToCsv([{id:'t1',time:'today',s:'BTCUSDT',side:'SELL',amount:300,price:100,pnl:25.5,source:'robot',note:'took profit, "clean"',tags:['breakout','scalp']}]);
assert(csv.split('\n')[0] === 'id,time,symbol,side,amount_usd,price,pnl,source,note,tags', 'tradesToCsv header row');
assert(csv.includes('"took profit, ""clean"""') && csv.includes('breakout; scalp') && csv.includes('25.5'), 'tradesToCsv escapes commas/quotes, joins tags');
assert(tradesToCsv([]).split('\n').length === 1, 'tradesToCsv empty history is header only');
// V30: position sizing
let size = positionSize({accountValue:10000,riskPct:1,entryPrice:100,stopDistancePct:2});
assert(size.riskAmount === 100 && size.stopPrice === 98 && size.positionValue === 5000 && size.units === 50 && !size.capped, 'positionSize 1% risk / 2% stop on $10k = $5k position');
size = positionSize({accountValue:10000,riskPct:10,entryPrice:100,stopDistancePct:1});
assert(size.capped && size.positionValue === 10000 && size.units === 100, 'positionSize capped at account value');
assert(positionSize({accountValue:0,riskPct:1,entryPrice:100,stopDistancePct:2}) === null && positionSize({accountValue:10000,riskPct:1,entryPrice:0,stopDistancePct:2}) === null, 'positionSize invalid input returns null');
// V30: daily P/L + max-daily-loss guard
const now = new Date(2026,11,18,22,0,0).getTime();
const dayTrades = [
  {side:'SELL',pnl:-150,ts:now-3600000},{side:'SELL',pnl:-80,ts:now-60000},
  {side:'BUY',pnl:null,ts:now},{side:'SELL',pnl:-999,ts:now-86400000},
];
assert(dailyPnl(dayTrades, now) === -230, 'dailyPnl sums only today realized sells');
assert(dailyLossGuardTriggered(dayTrades,{maxDailyLoss:200,maxDailyLossEnabled:true},now) === true, 'daily loss guard triggers at/beyond limit');
assert(dailyLossGuardTriggered(dayTrades,{maxDailyLoss:200,maxDailyLossEnabled:false},now) === false, 'daily loss guard respects disabled setting');
assert(dailyLossGuardTriggered([{side:'SELL',pnl:-50,ts:now}],{maxDailyLoss:200,maxDailyLossEnabled:true},now) === false, 'daily loss guard quiet above limit');
// V30: multi-timeframe consensus (weighted 15m/1h/4h/1d = 1/2/3/4)
let mtf = mtfConsensus({'15m':'BUY BIAS','1h':'BUY BIAS','4h':'BUY BIAS','1d':'BUY BIAS'});
assert(mtf.score === 100 && mtf.verdict === 'bullish' && mtf.buy === 4, 'mtfConsensus all buy = +100 bullish');
mtf = mtfConsensus({'15m':'BUY BIAS','1h':'HOLD','4h':'SELL BIAS','1d':'SELL BIAS'});
assert(mtf.score === -60 && mtf.verdict === 'bearish' && mtf.sell === 2, 'mtfConsensus higher timeframes outweigh 15m');
mtf = mtfConsensus({});
assert(mtf.score === 0 && mtf.verdict === 'neutral', 'mtfConsensus empty is neutral');
// V30: allocation + per-coin P/L
const slices = allocationSlices(5000,{BTCUSDT:0.05,ETHUSDT:1},{BTCUSDT:100000,ETHUSDT:3000},['BTCUSDT','ETHUSDT','SOLUSDT']);
assert(slices.length === 3 && slices[0].symbol === 'CASH' && Math.abs(slices.reduce((a,x)=>a+x.pct,0)-100) < 0.001, 'allocationSlices cash+coins percentages sum to 100');
assert(Math.abs(slices.find(x=>x.symbol==='BTCUSDT').pct - 38.4615) < 0.001, 'allocationSlices BTC share by live value');
const coinPnl = perCoinPnl(
  [{s:'BTCUSDT',side:'SELL',pnl:50},{s:'BTCUSDT',side:'SELL',pnl:-10},{s:'ETHUSDT',side:'SELL',pnl:5}],
  {BTCUSDT:0.1,ETHUSDT:0},{BTCUSDT:90000,ETHUSDT:0},{BTCUSDT:100000,ETHUSDT:3000},['BTCUSDT','ETHUSDT']);
assert(coinPnl[0].realized === 40 && coinPnl[0].unrealized === 1000 && coinPnl[0].total === 1040, 'perCoinPnl realized + open = total');
assert(coinPnl[1].realized === 5 && coinPnl[1].unrealized === 0, 'perCoinPnl no position = realized only');

// V31: live stream parsing (Binance combined-stream shapes)
let tick = parseMiniTicker({stream:'btcusdt@miniTicker',data:{e:'24hrMiniTicker',E:1000,s:'BTCUSDT',c:'110',o:'100',h:'115',l:'95',v:'12'}});
assert(tick.symbol === 'BTCUSDT' && tick.price === 110 && Math.abs(tick.changePct - 10) < 0.001, 'parseMiniTicker price + 24h change from open');
assert(parseMiniTicker({data:{s:'BTCUSDT',c:'0'}}) === null && parseMiniTicker(null) === null, 'parseMiniTicker rejects invalid payloads');
let kl = parseKline({stream:'ethusdt@kline_1h',data:{e:'kline',s:'ETHUSDT',k:{t:5000,i:'1h',o:'10',h:'12',l:'9',c:'11',v:'7',x:false}}});
assert(kl.symbol === 'ETHUSDT' && kl.interval === '1h' && kl.c === 11 && kl.closed === false, 'parseKline extracts OHLCV + interval');
let agg = parseAggTrade({stream:'btcusdt@aggTrade',data:{e:'aggTrade',s:'BTCUSDT',p:'100',q:'0.5',T:1234,m:false}});
assert(agg.side === 'BUY' && agg.price === 100 && agg.qty === 0.5 && agg.time === 1234, 'parseAggTrade taker buy when buyer is not maker');
agg = parseAggTrade({data:{s:'BTCUSDT',p:'99',q:'1',T:1235,m:true}});
assert(agg.side === 'SELL', 'parseAggTrade taker sell when buyer is maker');
let depth = parseDepth({stream:'btcusdt@depth20@1000ms',data:{lastUpdateId:9,bids:[['99','2'],['100','1'],['98','0']],asks:[['102','4'],['101','1']]}},10);
assert(depth.bids.length === 2 && depth.bids[0].price === 100 && depth.asks[0].price === 101 && depth.spread === 1, 'parseDepth sorts bids desc/asks asc, drops zero qty, spread');
assert(depth.asks[0].pct === 20 && depth.bids[0].pct === 34 && depth.asks[1].pct === 100 && depth.bids[1].pct === 100, 'parseDepth cumulative-USDT bar percentages (V121)');
depth = parseDepth({bids:Array.from({length:15},(_,i)=>[String(100-i),'1']),asks:[['101','1']]},10);
assert(depth.bids.length === 10 && parseDepth({nope:1}) === null, 'parseDepth caps at top 10 and rejects junk');
let merged = mergeKline([{t:1,o:1,h:1,l:1,c:1,v:1},{t:2,o:2,h:2,l:2,c:2,v:2}],{t:2,o:2,h:3,l:2,c:2.5,v:5},100);
assert(merged.length === 2 && merged[1].c === 2.5 && merged[1].h === 3, 'mergeKline updates current candle in place');
merged = mergeKline(merged,{t:3,o:2.5,h:3,l:2.5,c:3,v:1},2);
assert(merged.length === 2 && merged[0].t === 2 && merged[1].t === 3, 'mergeKline appends new candle and caps length');
assert(mergeKline(merged,{t:1,o:1,h:1,l:1,c:1,v:1},100).length === 2, 'mergeKline ignores stale candles');
assert(backoffDelay(0,0) === 1000 && backoffDelay(1,0) === 2000 && backoffDelay(10,0) === 30000, 'backoffDelay exponential with 30s cap');
assert(backoffDelay(0,1) === 1250 && backoffDelay(2,0.5) === 4500, 'backoffDelay adds up to 25% jitter');
assert(priceDirection(100,101) === 'up' && priceDirection(100,99) === 'down' && priceDirection(100,100) === 'flat' && priceDirection(0,5) === 'flat', 'priceDirection up/down/flat for flash');
const wsUrl = liveStreamUrl(['BTCUSDT','ETHUSDT'],'ETHUSDT','15m');
assert(wsUrl.startsWith('wss://data-stream.binance.vision/stream?streams=btcusdt@miniTicker/ethusdt@miniTicker/'), 'liveStreamUrl miniTicker for all coins');
assert(wsUrl.includes('ethusdt@kline_15m') && wsUrl.includes('ethusdt@aggTrade') && wsUrl.includes('ethusdt@depth20@1000ms'), 'liveStreamUrl selected kline + aggTrade + depth streams');


// V32: CoinMarketCap display helpers
assert(fmtCompactUsd(1980000000000) === '$1.98T' && fmtCompactUsd(45000000000) === '$45.00B' && fmtCompactUsd(11800000000) === '$11.80B', 'fmtCompactUsd trillions/billions');
assert(fmtCompactUsd(0) === '—' && fmtCompactUsd(null) === '—' && fmtCompactUsd(500) === '$500.00', 'fmtCompactUsd junk/small safe');
assert(fmtSupply(19800000) === '19.80M' && fmtSupply(589000000000000) === '589.00T' && fmtSupply(0) === '—', 'fmtSupply compact units');
const meta = cmcMetaLine({ rank: 1, marketCap: 1980000000000, volume24h: 45000000000, circulatingSupply: 19800000 }, 'BTC');
assert(meta === '#1 · MCap $1.98T · Vol 24h $45.00B · Supply 19.80M BTC', 'cmcMetaLine rank/mcap/volume/supply');
assert(cmcMetaLine(null, 'BTC') === '' && cmcMetaLine({}, 'BTC') === '', 'cmcMetaLine empty without quote');


// V33: time sorting + relative timestamps + market session + robot log entries
const now33 = 1700000000000;
assert(tradeTs({ts:now33}) === now33 && tradeTs({time:new Date(now33).toISOString()}) === now33 && tradeTs({}) === 0, 'V33 tradeTs prefers ts, parses legacy time, 0 for junk');
const sorted33 = sortByTimeDesc([{ts:1,id:'a'},{ts:3,id:'b'},{ts:2,id:'c'},{id:'d'}], x=>x.ts||0);
assert(sorted33.map(x=>x.id).join('') === 'bcad', 'V33 sortByTimeDesc newest first, undated last');
assert(relativeTime(now33-5000,now33,'en') === 'just now' && relativeTime(now33-5*60000,now33,'en') === '5m ago' && relativeTime(now33-2*3600000,now33,'en') === '2h ago' && relativeTime(now33-3*86400000,now33,'en') === '3d ago', 'V33 relativeTime en buckets');
assert(relativeTime(now33-5*60000,now33,'ar').includes('5') && relativeTime(0,now33,'en') === '', 'V33 relativeTime ar + invalid empty');
assert(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(fmtTimestamp(now33)) && fmtTimestamp(0) === '', 'V33 fmtTimestamp format + invalid empty');
assert(parseRobotLogEntry(now33+'|ROBOT BUY').ts === now33 && parseRobotLogEntry(now33+'|ROBOT BUY').text === 'ROBOT BUY' && parseRobotLogEntry('legacy entry').ts === 0, 'V33 parseRobotLogEntry new + legacy');
assert(marketSessionAt(new Date(Date.UTC(2026,0,1,3,0))).key === 'asia' && marketSessionAt(new Date(Date.UTC(2026,0,1,10,0))).key === 'europe' && marketSessionAt(new Date(Date.UTC(2026,0,1,15,0))).key === 'europe-us' && marketSessionAt(new Date(Date.UTC(2026,0,1,19,0))).key === 'us' && marketSessionAt(new Date(Date.UTC(2026,0,1,23,0))).key === 'asia-pre', 'V33 marketSessionAt UTC sessions');

// V34: AI Trading Engine helpers
const up34 = Array.from({length:90},(_,i)=>100+i*1.5);
const down34 = Array.from({length:90},(_,i)=>240-i*1.5);
assert(trendDetection(up34).trend === 'bullish' && trendDetection(down34).trend === 'bearish', 'V34 trendDetection bullish/bearish');
assert(trendDetection([1,2,3]).trend === 'sideways', 'V34 trendDetection short data sideways');
const confUp = entryConfirmation((()=>{let p=100;const a=[];for(let i=0;i<220;i++){p*=(i%4===3?0.988:1.008);a.push(p)}return a})()); // V131: realistic uptrend with pullback bars, not a straight-line parabola (RSI 100)
assert(confUp.emaOk && confUp.macdOk && confUp.confirmed >= 2, 'V34 entryConfirmation EMA+MACD confirm uptrend');
assert(entryConfirmation([1,2,3]).confirmed === 0, 'V34 entryConfirmation short data 0/3');
const confScore = aiConfidenceScore({score:60}, {confirmed:3}, {trend:'bullish'});
assert(confScore > aiConfidenceScore({score:60}, {confirmed:0}, {trend:'bearish'}) && confScore <= 97, 'V34 aiConfidenceScore rewards confirmation+trend alignment, capped');
assert(aiConfidenceScore(null, null, null) === 0, 'V34 aiConfidenceScore null analysis 0');
const se = smartEntry({price:120, closes:up34, stopLoss:2, takeProfit:4});
assert(se && se.entry <= 120 && se.stop < se.entry && se.target > se.entry && se.riskReward === 2, 'V34 smartEntry pullback entry + SL/TP + RR 1:2');
assert(smartEntry({price:0, closes:up34}) === null, 'V34 smartEntry invalid price null');
const scan = scanMarket([
 {symbol:'BTCUSDT', closes:up34, volumes:up34.map(()=>100), price:233, change:2},
 {symbol:'ETHUSDT', closes:down34, volumes:down34.map(()=>100), price:106, change:-2},
]);
assert(scan.length === 2 && scan[0].rank === 1 && scan[0].symbol === 'BTCUSDT' && scan[0].confidence >= scan[1].confidence, 'V34 scanMarket ranks bullish coin first with confidence');
const lev = leveragePnl({entry:100, exit:110, margin:100, leverage:5});
assert(lev.notional === 500 && lev.pnl === 50 && lev.roePct === 50 && !lev.liquidated, 'V34 leveragePnl x5 +10% move = +50% ROE on margin');
const levLoss = leveragePnl({entry:100, exit:70, margin:100, leverage:5});
assert(levLoss.pnl === -100 && levLoss.liquidated, 'V34 leveragePnl loss capped at margin (liquidated)');
assert(leveragePnl({entry:100, exit:110, margin:100, leverage:99}).leverage === 5, 'V34 leverage clamped to x5');
assert(Math.abs(liquidationPrice(100,5) - 80.5) < 1e-9 && liquidationPrice(100,1) === 0, 'V34 liquidationPrice x5 approx, none at x1');
assert(cooldownRemaining(1000000, 15, 1000000) === 15*60000 && cooldownRemaining(1000000, 30, 1000000+31*60000) === 0, 'V34 cooldownRemaining 15-30min window');
assert(cooldownRemaining(1000000, 2, 1000000) === 15*60000 && cooldownRemaining(1000000, 90, 1000000) === 30*60000, 'V34 cooldown clamped 15-30');
assert(positionAmount({sizingMode:'fixed', amount:250}, 10000) === 250 && positionAmount({sizingMode:'percent', sizePct:2}, 10000) === 200, 'V34 positionAmount fixed vs percent sizing');
const ja = journalAnalysis([
 {side:'SELL', s:'BTCUSDT', pnl:100, source:'robot'},
 {side:'SELL', s:'BTCUSDT', pnl:-40, source:'manual'},
 {side:'SELL', s:'ETHUSDT', pnl:70, source:'robot'},
 {side:'BUY', s:'BTCUSDT', pnl:null, source:'manual'},
]);
assert(ja.closed === 3 && ja.expectancy === 43.33 && ja.avgWin === 85 && ja.avgLoss === -40 && ja.bestSymbol.symbol === 'ETHUSDT' && ja.robotPnl === 170 && ja.manualPnl === -40, 'V34 journalAnalysis expectancy/avg/best/robot-vs-manual');
assert(journalAnalysis([]).closed === 0 && journalAnalysis([]).expectancy === null, 'V34 journalAnalysis empty safe');
// V34 robotDecision: confirmation gate + DCA off/on
const eng = {amount:100, stopLoss:2, takeProfit:4, maxPositions:1, assets:'ALL', requireConfirmation:true, dcaEnabled:false};
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:eng,openPositions:0,confirmation:{confirmed:1}}).action === 'HOLD', 'V34 robot waits for 2/3 confirmation');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:eng,openPositions:0,confirmation:{confirmed:3}}).action === 'BUY', 'V34 robot buys when confirmed 3/3');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:99,units:1,cash:1000,settings:eng,openPositions:1,confirmation:{confirmed:3}}).action === 'HOLD', 'V34 DCA off: no add to open position');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:99,units:1,cash:1000,settings:{...eng,dcaEnabled:true},openPositions:1,confirmation:{confirmed:3}}).action === 'BUY', 'V34 DCA on: adds to open position');

// ---- V34 full-spec ----
const ohlcUp = Array.from({length:260},(_,i)=>{const c=100+i;return{t:i,o:c-0.5,h:c+1,l:c-1,c,v:1000}});
assert(atr(ohlcUp) > 0 && adx(ohlcUp) > 50, 'V34 ATR + ADX strong trend');
const bb = bollingerBands(ohlcUp.map(x=>x.c));
assert(bb.upper > bb.mean && bb.mean > bb.lower && bb.percentB > 0.5, 'V34 Bollinger Bands');
assert(volumeMomentum(ohlcUp).volumeRatio === 1, 'V34 volume momentum ratio');
const regimeUp = marketRegime(ohlcUp);
assert(regimeUp.regime === 'trending' && regimeUp.tradeable && regimeUp.ema200 > 0, 'V34 regime trending + EMA200');
const ohlcDead = ohlcUp.map((x,i)=>({...x, v: i > 254 ? 10 : 1000}));
assert(marketRegime(ohlcDead).tradeable === false, 'V34 poor liquidity gate blocks');
const ohlcWild = Array.from({length:260},(_,i)=>{const c=100+(i%2?20:-20);return{t:i,o:c,h:c+15,l:c-15,c,v:1000}});
assert(marketRegime(ohlcWild).regime === 'high-volatility', 'V34 high volatility regime');
assert(drawdownPct(9000,10000) === 10, 'V34 drawdown pct');
const now34 = Date.now();
assert(robotTradesToday([{source:'robot',ts:now34},{source:'manual',ts:now34}],now34) === 1, 'V34 daily robot trade count');
assert(riskGateReason({settings:{maxDrawdownPct:10,dailyTradeLimit:5},trades:[],currentValue:8900,peakValue:10000,now:now34}).includes('drawdown'), 'V34 drawdown gate');
assert(riskGateReason({settings:{emergencyStop:true},trades:[],currentValue:10000,peakValue:10000,now:now34}).includes('emergency'), 'V34 emergency gate');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:{...eng,minRiskReward:3},openPositions:0,confirmation:{confirmed:3}}).reason.includes('risk/reward'), 'V34 RR validation blocks');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:eng,openPositions:0,confirmation:{confirmed:3},duplicate:true}).reason.includes('duplicate'), 'V34 duplicate signal avoided');
assert(robotDecision({signal:'HOLD',price:108,entry:100,units:1,cash:0,settings:{...eng,trailingStopEnabled:true,trailingStopPct:1.5,takeProfit:50},openPositions:1,peakPrice:110}).reason === 'trailing stop', 'V34 trailing stop sells');
const mtf6 = mtfConsensus({'1m':'BUY BIAS','5m':'BUY BIAS','15m':'BUY BIAS','1h':'BUY BIAS','4h':'BUY BIAS','1d':'BUY BIAS'});
assert(mtf6.score === 100 && mtf6.buy === 6, 'V34 MTF 1m-1d consensus');
const btFee = runBacktest(dip, {...settings,requireConfirmation:false}, 10000, {feePct:1,slippagePct:0.5});
const btFree = runBacktest(dip, {...settings,requireConfirmation:false}, 10000, {});
assert(btFee.feesPaid >= 0 && btFee.finalValue <= btFree.finalValue + 1e-9, 'V34 backtest fees/slippage reduce value');
assert('profitFactor' in btFee && 'maxDrawdownPct' in btFee && 'expectancy' in btFee && 'sharpe' in btFee, 'V34 backtest advanced metrics present');
const bm = backtestMetrics([{side:'SELL',pnl:100},{side:'SELL',pnl:-50}], [10000,10100,10050], 10000, 10050);
assert(bm.profitFactor === 2 && bm.expectancy === 25 && bm.maxDrawdownPct > 0, 'V34 profit factor/expectancy/drawdown');
assert(strategyRiskRating({maxDrawdownPct:20},{leverage:5,dcaEnabled:true}) === 'High' && strategyRiskRating({maxDrawdownPct:0},{leverage:1}) === 'Low', 'V34 strategy risk rating');

const fakeStore={getItem:k=>({quant_token:'tok',quant_email:'a@b.c'})[k]||null};
assert(sessionFromStorage(fakeStore).loggedIn===true && sessionFromStorage(fakeStore).token==='tok','auth session restored from storage token+email');
assert(sessionFromStorage({getItem:()=>null}).loggedIn===false,'auth session empty storage logged out');
assert(sessionFromStorage({getItem:k=>k==='quant_token'?'tok':null}).loggedIn===false,'auth session token without email not logged in');

// ---- V66: ensemble, optimizer, heatmap, correlation, whale, QEX, NFT, roadmap ----
const ens = ensembleSignal(bullCloses, bullVols, bullCloses.map((c,i)=>({t:i,o:c,h:c+1,l:c-1,c,v:bullVols[i]})));
assert(ens && ens.votes.length === 7 && ens.score > 0 && ens.agreement >= 0 && ens.agreement <= 100, 'V66 ensemble votes 7 indicators, bullish score');
const wsum = Object.values(normalizeEnsembleWeights({rsi:2,ema:2})).reduce((x,y)=>x+y,0);
assert(Math.abs(wsum - 1) < 0.01 && normalizeEnsembleWeights(null).ema > 0, 'V66 ensemble weights normalize');
const learned = learnEnsembleWeights(bullCloses, bullVols, bullCloses.map((c,i)=>({t:i,o:c,h:c+1,l:c-1,c,v:bullVols[i]})), {horizon:5});
assert(learned.samples > 10 && Math.abs(Object.values(learned.weights).reduce((x,y)=>x+y,0) - 1) < 0.01 && learned.stats.rsi.samples >= 0, 'V66 learned ensemble weights from backtest');
const opt = optimizeStrategy(dip, {...settings, requireConfirmation:false}, {candleMinutes:60, feePct:0.1, slippagePct:0.05});
assert(opt.tested === 48 && opt.best && opt.results.length === 10 && opt.best.objective >= opt.results[9].objective, 'V66 optimizer grid 48 combos ranked');
assert([15,20,30].includes(opt.best.cooldownMin) && opt.best.stopLoss > 0 && opt.best.takeProfit > 0, 'V66 optimizer best params valid');
const corrA = Array.from({length:100},(_,i)=>100*Math.pow(1.01,i)*(i%2?1.02:0.99));
const corr = correlationMatrix({BTCUSDT:corrA, ETHUSDT:corrA.map(x=>x*2), SOLUSDT:corrA.map(x=>10000/x)});
assert(corr.matrix[0][0] === 1 && corr.matrix[0][1] > 0.99 && corr.matrix[0][2] < -0.99 && corr.samples === 99, 'V66 correlation matrix +/-1');
const heat = portfolioHeatmap({cash:9000, units:{BTCUSDT:0.01}, entries:{BTCUSDT:100000}, prices:{BTCUSDT:110000}, changes:{BTCUSDT:2}, margins:{BTCUSDT:1000}, symbols:['BTCUSDT']});
assert(heat[0].symbol === 'CASH' && Math.abs(heat.find(t=>t.symbol==='BTCUSDT').pnl - 100) < 0.01 && heat.find(t=>t.symbol==='BTCUSDT').bucket === 'strong-up', 'V66 portfolio heatmap exposure/pnl');
assert(marketHeatmap([{symbol:'BTCUSDT',change:6,score:100}])[0].bucket === 'strong-up', 'V66 market heatmap bucket');
const whale = whaleTradeAlert({symbol:'BTCUSDT',price:100000,qty:1,side:'BUY'}, [{price:100000,qty:0.01},{price:100000,qty:0.02}], {whaleThresholdUsd:50000, whaleMultiplier:8});
assert(whale.isWhale && whale.notional === 100000 && whale.ratio > 8, 'V66 whale alert threshold+median');
assert(whaleTradeAlert({price:100,qty:1}, [{price:100,qty:1}], {whaleThresholdUsd:50000, whaleMultiplier:8}).isWhale === false, 'V66 normal trade not whale');
const spike = volumeSpike(Array.from({length:25},(_,i)=>({c:100,v:i===24?5000:1000})));
assert(spike.isSpike && spike.ratio === 5, 'V66 volume spike');
const qa = qexAwards([
  {id:'a',s:'BTCUSDT',side:'SELL',pnl:50,note:'good',tags:[]},
  {id:'b',s:'ETHUSDT',side:'SELL',pnl:-5},
  {id:'c',s:'SOLUSDT',side:'BUY',pnl:null,tags:['plan']},
], ['close:b']);
assert(qa.total === 25 + 5 + 5 && qa.awards.length === 3, 'V66 QEX awards win/journal, already-awarded skipped');
const rarityCounts = {common:0,rare:0,epic:0,legendary:0};
for (let i=1;i<=777;i++) rarityCounts[nftRarity(i)]++;
assert(rarityCounts.legendary === 15 && rarityCounts.epic === 78 && rarityCounts.rare === 218 && rarityCounts.common === 466, 'V66 NFT rarity distribution 466/218/78/15');
const nft1 = nftTraits(42), nft2 = nftTraits(42);
assert(JSON.stringify(nft1) === JSON.stringify(nft2) && nft1.id === 42 && nft1.power >= 35 && nft1.power <= 100, 'V66 NFT deterministic traits');
assert(nftSvg(42).includes('<svg') && nftSvg(42).includes('#42') && nftSvg(42) === nftSvg(42), 'V66 NFT procedural SVG deterministic');
assert(nftMintCost('common') === 50 && nftMintCost('legendary') === 777, 'V66 NFT mint costs by rarity');
assert(nftPickMint([1,2,3], 0) === 4 && nftPickMint(Array.from({length:777},(_,i)=>i+1), 0.5) === null, 'V66 NFT random mint pick unowned / complete');
assert(roadmapProgress([{status:'done'},{status:'done'},{status:'current'},{status:'future'}]) === 63, 'V66 roadmap progress');


// ---- V67: AI chat, builder, social, badges, drawings, multi-account ----
const chatCtx={prices:{BTCUSDT:100000,ETHUSDT:3000},changes:{BTCUSDT:2.5,ETHUSDT:-1},selected:'BTCUSDT',signal:'BUY BIAS',rsi:55,portfolioValue:10500,cash:9000,openPositions:1,robot:{on:true,amount:100,stopLoss:2,takeProfit:4,leverage:4},risk:{riskPct:1,maxDailyLoss:200,maxDailyLossEnabled:true},qexPoints:250,nftCount:3,badgesUnlocked:4,badgesTotal:12,paperAccount:'Main'};
assert(aiChatAnswer('How is BTC doing?',chatCtx).includes('100,000') && aiChatAnswer('How is BTC doing?',chatCtx).includes('+2.50%'),'V67 chat BTC price from live ctx');
assert(aiChatAnswer('what is the signal?',chatCtx).includes('BUY BIAS'),'V113 chat signal answer (Arabic removed)');
assert(aiChatAnswer('Is the robot on?',chatCtx).includes('ON') && aiChatAnswer('portfolio balance',chatCtx).includes('10,500'),'V67 chat robot + portfolio');
assert(aiChatAnswer('help',chatCtx).includes('QEX'),'V113 chat help');
const strat={name:'Dip',symbol:'BTCUSDT',action:'BUY',conditions:[{indicator:'rsi',op:'<=',value:100},{indicator:'emaSpread',op:'>',value:-10}]};
const ev67=evaluateStrategyBlocks(strat,bullCloses);
assert(ev67.matched===true && ev67.action==='BUY' && ev67.results.length===2,'V67 builder evaluate AND conditions');
assert(evaluateStrategyBlocks({action:'SELL',conditions:[{indicator:'rsi',op:'<',value:1}]},bullCloses).matched===false,'V67 builder no-match');
assert(indicatorValue('rsi',[1,2,3])===null && indicatorValue('price',bullCloses)===bullCloses[bullCloses.length-1],'V67 indicatorValue guards');
const bt67=testStrategyBlocks({action:'BUY',conditions:[{indicator:'rsi',op:'<',value:45}]},dip,{amount:1000});
assert(bt67.signals>=1 && Number.isFinite(bt67.finalValue),'V67 builder test on candles');
const feed=socialFeedFromLeaderboard([{username:'alice',pnlPct:5,riskRating:'Low',stats:{closed:10,winRate:60}},{username:'bob',pnlPct:20,stats:{closed:2}}],['alice']);
assert(feed[0].username==='alice' && feed[0].following && feed[0].text.includes('60% win rate'),'V67 social feed followed first, real stats');
const badges=computeAchievements({trades:[{side:'SELL',pnl:10,source:'robot',note:'x'}],portfolioValue:11500,qexLifetime:600,nftCount:1,strategyCount:1,followingCount:3});
assert(badges.length===12 && badges.find(b=>b.id==='first-win').unlocked && badges.find(b=>b.id==='profit-10').unlocked && !badges.find(b=>b.id==='wins-5').unlocked,'V67 achievements unlock/progress');
assert(Math.abs(drawingMeasure({y1:100,y2:110}).pct-10)<1e-9 && drawingMeasure({y1:0,y2:5}).pct===0,'V67 drawing measure pct');
const accts=[{id:'main',name:'Main',snapshot:null},{id:'scalp',name:'Scalping',snapshot:freshPaperSnapshot()}];
const sw=switchPaperAccount(accts,'main','scalp',{cash:8000,units:{BTCUSDT:0.01},entries:{},margins:{},leverageBy:{},trades:[{id:'x'}],equity:[],peakValue:10000});
assert(sw.switched && sw.activeId==='scalp' && sw.snapshot.cash===10000 && sw.accounts[0].snapshot.cash===8000 && sw.accounts[0].snapshot.trades.length===1,'V67 multi-account switch saves current, loads fresh');
assert(switchPaperAccount(accts,'main','main',{}).switched===false && freshPaperSnapshot().cash===10000,'V67 multi-account same/no-op + fresh 10k');


// ---- V68: grid bot, DCA bot, arbitrage, options, futures, tax ----
assert(JSON.stringify(gridLevels(90,110,5,'arithmetic')) === '[90,95,100,105,110]', 'V68 grid arithmetic levels');
const geo = gridLevels(100,121,3,'geometric');
assert(Math.abs(geo[1]-110) < 1e-9 && gridLevels(110,90,5).length === 0 && gridLevels(90,110,2).length === 0, 'V68 grid geometric + invalid range');
let gridBot = {...defaultV68().grid, on:true, symbol:'BTCUSDT', lower:90, upper:110, levels:5, amountPerGrid:100, lastPrice:102};
let gres = gridBotStep(gridBot, 99, 1000);
assert(gres.actions.length === 1 && gres.actions[0].side === 'BUY' && gres.actions[0].price === 100 && gres.bot.held.length === 1, 'V68 grid buys crossing down through level');
gres = gridBotStep(gres.bot, 106, 2000);
assert(gres.actions.length === 1 && gres.actions[0].side === 'SELL' && gres.actions[0].price === 105 && gres.bot.realizedPnl > 4 && gres.bot.held.length === 0, 'V68 grid sells one level up with profit');
gres = gridBotStep({...gridBot, lastPrice:112}, 89, 3000);
assert(gres.bot.held.length === 4 && gres.actions.filter(a=>a.side==='BUY').length === 4, 'V68 grid budget caps held levels');
assert(gridBotStep({...gridBot, on:false}, 99, 4000).actions.length === 0, 'V68 grid off does nothing');
let dcaBot = {...defaultV68().dca, on:true, symbol:'ETHUSDT', amount:100, intervalHours:24, dropPct:2, maxOrders:3};
let dres = dcaBotStep(dcaBot, 100, 1000000);
assert(dres.actions.length === 1 && dres.actions[0].reason === 'schedule' && Math.abs(dres.bot.avgEntry - 100.1) < 0.2, 'V68 DCA first scheduled buy');
dres = dcaBotStep(dres.bot, 99, 1000000 + 3600000);
assert(dres.actions.length === 0, 'V68 DCA waits inside interval without dip');
dres = dcaBotStep(dres.bot, 97, 1000000 + 2*3600000);
assert(dres.actions.length === 1 && dres.actions[0].reason === 'dip' && dres.bot.orders.length === 2, 'V68 DCA dip booster below avg entry');
dres = dcaBotStep(dres.bot, 97, 1000000 + 26*3600000);
assert(dres.bot.orders.length === 3 && dres.bot.on === false, 'V68 DCA stops at max orders');
const arbBase = Array.from({length:120},(_,i)=>100*Math.pow(1.002,i)*(1+Math.sin(i/6)*0.01));
const arbSeries = {BTCUSDT:arbBase, ETHUSDT:arbBase.map((v,i)=>v*0.5*(1+0.002*Math.sin(i/3))*(i>100?1-(i-100)*0.0015:1)), SOLUSDT:arbBase.map(v=>10000/v)};
const arb = arbitrageScanner(arbSeries, {minCorr:0.7, minZ:1.5});
assert(arb.length >= 1 && arb[0].correlation >= 0.7 && Math.abs(arb[0].zScore) >= 1.5 && arb[0].action.includes('LONG'), 'V68 arbitrage scanner finds stretched correlated pair');
assert(arbitrageScanner({BTCUSDT:arbBase}, {}).length === 0, 'V68 arbitrage needs two series');
const callQ = optionPrice({spot:100, strike:100, days:30, volPct:60, type:'call'});
const putQ = optionPrice({spot:100, strike:100, days:30, volPct:60, type:'put'});
assert(callQ.premium > 5 && callQ.premium < 9 && callQ.delta > 0.4 && callQ.delta < 0.65, 'V68 Black-Scholes ATM call premium/delta');
assert(Math.abs(callQ.premium - putQ.premium) < 1, 'V68 put-call parity near ATM');
assert(optionPrice({spot:120, strike:100, days:0, type:'call'}).premium === 20 && optionPrice({spot:0, strike:100, days:30}) === null, 'V68 option expiry intrinsic + invalid');
const optPos = {symbol:'BTCUSDT', type:'call', strike:100, premium:callQ.premium, contracts:2, expiryDays:30, volPct:60, openedAt:1000000};
const optMark = optionMark(optPos, 110, 1000000 + 86400000);
assert(optMark.pnl > 0 && optMark.daysRemaining === 29 && !optMark.expired, 'V68 option mark-to-market profit');
assert(optionMark(optPos, 90, 1000000 + 31*86400000).expired === true, 'V68 option expiry detected');
assert(Math.abs(futuresLiquidationPrice(100, 5, 'long') - 80.5) < 1e-9 && Math.abs(futuresLiquidationPrice(100, 5, 'short') - 119.5) < 1e-9, 'V68 futures liquidation prices');
const futPos = {symbol:'BTCUSDT', side:'long', margin:100, leverage:5, entry:100, fundingRatePct:0.01, openedAt:0, lastFundingAt:0, fundingCashflow:0, status:'open'};
assert(futuresPnl(futPos, 110).pnl === 50 && futuresPnl({...futPos, side:'short'}, 110).pnl === -50, 'V68 futures long/short P/L');
assert(futuresPnl(futPos, 79).liquidated === true && futuresPnl(futPos, 79).pnl === -100, 'V68 futures liquidation caps loss at margin');
assert(fundingPayment(futPos) === -0.05 && fundingPayment({...futPos, side:'short'}) === 0.05, 'V68 funding long pays short when positive');
let fres = futuresStep(futPos, 100, 16*3600000);
assert(fres.actions.length === 1 && fres.actions[0].periods === 2 && Math.abs(fres.position.fundingCashflow + 0.1) < 1e-9, 'V68 futures funding applied per 8h');
fres = futuresStep(futPos, 79, 3600000);
assert(fres.position.status === 'liquidated' && fres.position.realizedPnl === -100, 'V68 futures step liquidates');
const taxTrades = [
  {id:'1', s:'BTCUSDT', side:'BUY', amount:1000, price:100, ts:Date.UTC(2024,0,1)},
  {id:'2', s:'BTCUSDT', side:'BUY', amount:1000, price:200, ts:Date.UTC(2025,0,1)},
  {id:'3', s:'BTCUSDT', side:'SELL', amount:4500, price:300, ts:Date.UTC(2025,5,1), pnl:2000},
];
const tax = taxReport(taxTrades, 2025);
assert(tax.rows.length === 2 && tax.summary.proceeds === 4500 && tax.summary.costBasis === 2000 && tax.summary.gain === 2500, 'V68 tax FIFO proceeds/cost/gain');
assert(tax.summary.longGain === 2000 && tax.summary.shortGain === 500, 'V68 tax long/short term split');
assert(taxReport(taxTrades, 2024).rows.length === 0 && taxReport([{s:'ETHUSDT',side:'SELL',amount:500,price:50,ts:Date.UTC(2025,0,2),pnl:100}], 2025).summary.unmatched === 1, 'V68 tax year filter + unmatched lot');
const taxCsv = taxReportCsv(tax);
assert(taxCsv.startsWith('symbol,acquired_at,sold_at') && taxCsv.split('\n').length === 3 && taxCsv.includes('BTCUSDT'), 'V68 tax CSV export');
assert(defaultV68().grid.on === false && defaultV68().dca.on === false && defaultV68().options.length === 0, 'V68 defaults paper-safe off');

// ---- V69: rebalancing, staking/lending, NFT QEX market, tournaments, API/webhooks ----
const reb = rebalancePlan(5000, {BTCUSDT:0.05}, {BTCUSDT:100000}, {CASH:20,BTCUSDT:35,ETHUSDT:45}, 5);
assert(reb.ok && reb.total === 10000 && reb.rows.find(r=>r.symbol==='ETHUSDT').action === 'BUY' && reb.rows.find(r=>r.symbol==='BTCUSDT').action === 'SELL', 'V69 rebalance plan drift actions');
assert(rebalancePlan(10000, {}, {}, {CASH:50,BTCUSDT:50}, 60).trades.length === 0, 'V69 rebalance threshold holds');
assert(rebalancePlan(0, {}, {}, {CASH:0}, 5).ok === false, 'V69 rebalance invalid targets');
const rebApplied = applyRebalance(5000, {BTCUSDT:0.05}, {BTCUSDT:80000}, {BTCUSDT:100000,ETHUSDT:100}, reb, 0.1);
assert(rebApplied.trades.length === 2 && rebApplied.fees > 0 && rebApplied.units.ETHUSDT > 40 && rebApplied.units.BTCUSDT < 0.05 && rebApplied.cash > 1500, 'V69 apply rebalance sells then buys with fees');
const stk = stakingReward({amount:1000, apyPct:36.5, lockDays:30, startedAt:0, lastClaimAt:0}, 10*86400000);
assert(stk.accrued > 9.9 && stk.accrued < 10.2 && stk.matured === false, 'V69 staking reward accrual + lock');
assert(stakingReward({amount:1000, apyPct:0, lockDays:30, startedAt:0}, 31*86400000).matured === true, 'V69 staking matures');
const lendH = lendingHealth([
  {kind:'supply', amount:1000, apyPct:0, startedAt:0, status:'open'},
  {kind:'borrow', amount:500, apyPct:0, startedAt:0, status:'open'},
  {kind:'supply', amount:9999, apyPct:0, startedAt:0, status:'closed'}], 86400000);
assert(lendH.supplied === 1000 && lendH.borrowed === 500 && lendH.maxBorrow === 700 && Math.abs(lendH.healthFactor-1.6) < 1e-9, 'V69 lending health/LTV');
assert(lendingInterest({amount:1000, apyPct:36.5, startedAt:0}, 10*86400000).interest > 9.9, 'V69 lending interest accrual');
assert(nftMarketFee(200) === 5, 'V69 NFT market fee 2.5%');
const nftBuy = nftMarketBuy({tokenId:7, priceQex:200}, 500, []);
assert(nftBuy.ok && nftBuy.cost === 200 && nftBuy.sellerGets === 195, 'V69 NFT market buy');
assert(nftMarketBuy({tokenId:7, priceQex:200}, 100, []).ok === false && nftMarketBuy({tokenId:7, priceQex:200}, 500, [7]).ok === false, 'V69 NFT buy guards QEX/owned');
const nftSell = nftMarketSell({tokenId:7, priceQex:200}, [7]);
assert(nftSell.ok && nftSell.net === 195 && nftMarketSell({tokenId:7, priceQex:200}, []).ok === false, 'V69 NFT market sell net + ownership guard');
const simListings = simulatedNftListings([1,2], [3], 12);
assert(simListings.length === 12 && simListings.every(l=>l.simulated && l.priceQex >= 10 && ![1,2,3].includes(l.tokenId)), 'V69 simulated NFT listings exclude owned/listed');
assert(tournamentDefs().length === 3 && tournamentScore(10000,11000) === 10, 'V69 tournament defs/score');
const tourn = tournamentRank(5, tournamentDefs()[0].participants);
assert(tourn.rank === 1 && tourn.rows[0].name === 'You' && tourn.total === 6, 'V69 tournament rank vs simulated');
const apiMade = makeApiKeyRecord('my-bot', 'abcdef0123456789abcdef0123456789', 123);
assert(apiMade.secret.startsWith('qex_sim_') && apiMade.record.prefix === apiMade.secret.slice(0,16) && !JSON.stringify(apiMade.record).includes(apiMade.secret), 'V69 API key simulated, record stores prefix only');
assert(webhookLogEntry('ping','https://example.com/hook',123).status === 'simulated 200 OK' && webhookLogEntry('ping','not a url',123).status === 'invalid URL', 'V69 webhook log simulated + URL validation');
assert(defaultV69().staking.length === 0 && defaultV69().rebalance.targets.BTCUSDT === 35, 'V69 defaults paper-safe');


// ---- V70: advisor, sentiment, on-chain sim, competitions, install, themes ----
const advConc = portfolioAdvisor({slices:[{symbol:'CASH',pct:5},{symbol:'BTCUSDT',pct:90},{symbol:'ETHUSDT',pct:5}],drawdownPct:12,winRate:30,closedTrades:10,sentimentScore:-50,riskProfile:'conservative',goal:'preserve',robotOn:true,leverage:5});
assert(advConc.maxSymbol === 'BTCUSDT' && advConc.health < 55 && advConc.recommendations.length >= 3, 'V70 advisor flags concentration/drawdown');
const advBal = portfolioAdvisor({slices:[{symbol:'CASH',pct:25},{symbol:'BTCUSDT',pct:35},{symbol:'ETHUSDT',pct:25},{symbol:'SOLUSDT',pct:15}],drawdownPct:1,winRate:60,closedTrades:10,sentimentScore:10,riskProfile:'balanced',goal:'growth'});
assert(advBal.health > advConc.health && advBal.diversification > advConc.diversification, 'V70 advisor balanced beats concentrated');
assert(portfolioAdvisor({slices:[{symbol:'CASH',pct:100}]}).recommendations[0].includes('100% paper cash'), 'V70 advisor all-cash advice');
const sent = headlineSentiment([{title:'Bitcoin surge to record high as ETF inflow grows'},{title:'Ethereum crash warning after hack losses'},{title:'Solana upgrade launch'}]);
assert(sent.total === 3 && sent.positive >= 2 && sent.negative === 1 && sent.perCoin.BTC.mentions === 1, 'V70 headline sentiment counts + per-coin');
assert(headlineSentiment(['Bitcoin rally gains']).label === 'Bullish' && headlineSentiment([]).score === 0, 'V70 sentiment label + empty safe');
const ocCandles = Array.from({length:30},(_,i)=>({c:100+i,v:i===29?5000:1000}));
const oc = onchainSimulated(ocCandles);
assert(oc.ok && oc.simulated && oc.volumeRatio > 2 && oc.activeAddresses > 0 && oc.exchangeNetflow < 0, 'V70 on-chain sim from volume');
assert(onchainSimulated([{c:1,v:1}]).ok === false, 'V70 on-chain sim short data safe');
const comp = competitionStandings([{username:'a',pnlPct:5},{username:'b',pnlPct:20}],{username:'me',pnlPct:10});
assert(comp[0].username === 'b' && comp[1].me && comp[1].rank === 2 && comp[1].prizeQex === 300, 'V70 competition standings insert me + prize');
assert(competitionStandings([{username:'me',pnlPct:1}],{username:'me',pnlPct:9}).length === 1, 'V70 competition dedupes me');
assert(competitionEndsAt(Date.UTC(2026,11,19,12)) > Date.UTC(2026,11,19,12), 'V70 competition week end future');
assert(installGuideSteps('ios').some(s=>s.includes('Home Screen')) && installGuideSteps('android').length >= 3 && installGuideSteps('desktop').length >= 3, 'V70 install guide steps per platform');
assert(shortcutMap()['Alt+I'] === 'insights' && shortcutMap()['Alt+S'] === 'settings', 'V70 shortcuts map');
assert(validHexColor('#a7f36b') && !validHexColor('red') && !validHexColor('#12345'), 'V70 hex validation');
assert(themePreset('emerald').accent === '#34d399' && themePreset('nope').preset === 'dark', 'V70 theme presets');
const thSan = sanitizeCustomTheme({preset:'custom',accent:'#FF0000',bg:'evil',radius:99});
assert(thSan.accent === '#ff0000' && thSan.bg === '#060b12' && thSan.radius === 28, 'V70 custom theme sanitize/clamp');
assert(defaultV70().competition.claimed === false && defaultV70().theme.preset === 'dark', 'V70 defaults paper-safe');

// ---- V71: advanced orders, margin sim, prediction, launchpad, referral, security ----
assert(advOrderValidate({symbol:'BTCUSDT',type:'limit',amountUsd:100,limitPrice:90000}).ok, 'V71 limit order validates');
assert(!advOrderValidate({symbol:'BTCUSDT',type:'oco',amountUsd:100,tpPrice:90,slPrice:95}).ok, 'V71 OCO TP must exceed SL');
assert(!advOrderValidate({symbol:'BTCUSDT',type:'iceberg',amountUsd:40,limitPrice:1,slices:5}).ok, 'V71 iceberg slices min $10');
const limBuy = advOrderStep({symbol:'BTCUSDT',type:'limit',side:'BUY',amountUsd:100,filledUsd:0,limitPrice:90000,status:'open'}, 89000, 1000);
assert(limBuy.fillUsd === 100 && limBuy.order.status === 'filled', 'V71 limit buy fills below limit');
assert(advOrderStep({symbol:'BTCUSDT',type:'limit',side:'BUY',amountUsd:100,filledUsd:0,limitPrice:90000,status:'open'}, 91000, 1000).fillUsd === 0, 'V71 limit buy waits above limit');
const stopLim = advOrderStep({symbol:'BTCUSDT',type:'stop-limit',side:'SELL',amountUsd:100,filledUsd:0,triggerPrice:90000,limitPrice:89500,status:'open'}, 89800, 1000);
assert(stopLim.fillUsd === 100 && stopLim.order.status === 'filled', 'V71 stop-limit triggers then fills');
assert(advOrderStep({symbol:'BTCUSDT',type:'stop-limit',side:'SELL',amountUsd:100,filledUsd:0,triggerPrice:90000,limitPrice:89500,status:'open'}, 89400, 1000).order.status === 'triggered', 'V71 stop-limit triggered waits for limit');
const ocoTp = advOrderStep({symbol:'BTCUSDT',type:'oco',side:'SELL',amountUsd:100,filledUsd:0,tpPrice:110000,slPrice:90000,status:'open'}, 111000, 1000);
assert(ocoTp.event === 'oco-tp' && ocoTp.order.status === 'filled', 'V71 OCO take-profit leg fills, other cancels');
assert(advOrderStep({symbol:'BTCUSDT',type:'oco',side:'SELL',amountUsd:100,filledUsd:0,tpPrice:110000,slPrice:90000,status:'open'}, 89000, 1000).event === 'oco-sl', 'V71 OCO stop-loss leg fills');
const ice = advOrderStep({symbol:'BTCUSDT',type:'iceberg',side:'BUY',amountUsd:100,filledUsd:0,limitPrice:90000,slices:5,status:'open'}, 89000, 1000);
assert(ice.fillUsd === 20 && ice.order.status === 'partial' && ice.order.filledUsd === 20, 'V71 iceberg fills one slice');
assert(advOrderStep({symbol:'BTCUSDT',type:'limit',side:'BUY',amountUsd:100,filledUsd:0,limitPrice:90000,status:'open',expiresAt:500}, 89000, 1000).order.status === 'expired', 'V71 order expiry');
assert(marginLiqPrice(100, 5, 'long', 'isolated', 0, 100) === 82 && marginLiqPrice(100, 5, 'short', 'isolated', 0, 100) === 118, 'V71 margin liquidation prices');
assert(marginLiqPrice(100, 5, 'long', 'cross', 10000, 100) < 82, 'V71 cross margin liquidation further away');
assert(marginPnl({margin:100,leverage:5,entry:100,side:'long'}, 110) === 50 && marginPnl({margin:100,leverage:5,entry:100,side:'short'}, 110) === -50, 'V71 margin PnL long/short');
const mgInt = marginStep({margin:1000,leverage:3,entry:100,side:'long',mode:'isolated',status:'open',openedAt:0,lastInterestAt:0,interestPaid:0}, 100, 10*3600000);
assert(mgInt.interest === 2 && mgInt.position.interestPaid === 2, 'V71 margin hourly interest on borrowed part');
const mgLiq = marginStep({margin:100,leverage:5,entry:100,side:'long',mode:'isolated',status:'open',openedAt:0,lastInterestAt:0,interestPaid:0}, 80, 1000);
assert(mgLiq.event === 'liquidated' && mgLiq.position.realizedPnl === -90, 'V71 margin liquidation capped at 90% margin');
assert(predictionYesPrice(100, 100, 24) === 0.5 && predictionYesPrice(110, 100, 24) > 0.9 && predictionYesPrice(90, 100, 24) < 0.1, 'V71 prediction YES pricing');
const predWin = predictionResolve({symbol:'BTCUSDT',side:'YES',strike:100,shares:200,costQex:100,status:'open',expiresAt:1000}, 105, 2000);
assert(predWin.event === 'won' && predWin.payoutQex === 200, 'V71 prediction YES resolves payout');
assert(predictionResolve({symbol:'BTCUSDT',side:'NO',strike:100,shares:200,status:'open',expiresAt:1000}, 105, 2000).event === 'lost', 'V71 prediction NO loses above strike');
assert(predictionResolve({symbol:'BTCUSDT',side:'YES',strike:100,shares:1,status:'open',expiresAt:5000}, 105, 2000).event === '', 'V71 prediction waits for expiry');
assert(launchpadProjects().length === 4 && launchpadProjects().every(p=>p.minQex < p.maxQex), 'V71 launchpad fictional projects');
const vestCliff = launchpadVesting({projectId:'mechachain',tokens:100,claimedTokens:0,boughtAt:0}, 3*86400000);
assert(vestCliff.vested === 0 && vestCliff.claimable === 0, 'V71 launchpad cliff blocks vesting');
const vestHalf = launchpadVesting({projectId:'mechachain',tokens:100,claimedTokens:10,boughtAt:0}, (7+45)*86400000);
assert(Math.abs(vestHalf.vested-50) < 0.01 && Math.abs(vestHalf.claimable-40) < 0.01, 'V71 launchpad linear vesting minus claimed');
assert(launchpadVesting({projectId:'robofi',tokens:100,claimedTokens:0,boughtAt:0}, 31*86400000).vested === 100, 'V71 launchpad fully vested');
assert(/^QEX-[A-Z0-9]{6}$/.test(referralCodeFor('mohamed_36')) && referralCodeFor('mohamed_36') === referralCodeFor('mohamed_36') && referralCodeFor('a') !== referralCodeFor('b'), 'V71 referral code deterministic');
assert(referralTier(0).name === 'Starter' && referralTier(10).name === 'Silver' && referralTier(30).bonusQex === 250, 'V71 referral tiers');
assert(securityScore({emailOtp:true,username:true,avatar:true,leaderboardPrivate:true,twoFaGuideRead:true,emailSecured:true,codesPrivate:true,apiKeysSafe:true}).pct === 100, 'V71 security score full');
assert(securityScore({}).grade === 'Weak' && securityScore({emailOtp:true,username:true,leaderboardPrivate:true,apiKeysSafe:true}).pct === 50, 'V71 security score partial');
assert(defaultV71().margin.balance === 10000 && defaultV71().orders.length === 0, 'V71 defaults paper-safe');

// ---- V72: forecast bands / volatility / simulated derivatives data ----
const upCloses=Array.from({length:150},(_,i)=>100*Math.exp(i*0.004+Math.sin(i/5)*0.01));
const fc72=forecastBands(upCloses,24);
assert(fc72.ok && fc72.rows.length===3 && fc72.rows[2].step===24, 'V72 forecast bands horizons');
assert(fc72.rows[2].low2<fc72.rows[2].low1 && fc72.rows[2].low1<fc72.rows[2].mid && fc72.rows[2].mid<fc72.rows[2].high1 && fc72.rows[2].high1<fc72.rows[2].high2, 'V72 forecast band ordering');
assert(fc72.probUp>50 && fc72.trend==='up' && fc72.sigmaPct>0, 'V72 uptrend prob/trend');
const downCloses=Array.from({length:150},(_,i)=>100*Math.exp(-i*0.004+Math.sin(i/5)*0.01));
assert(forecastBands(downCloses,24).probUp<50, 'V72 downtrend prob below 50');
assert(!forecastBands([1,2,3],24).ok && forecastBands(upCloses,999).horizon===24, 'V72 forecast guards');
assert(logReturns([100,110]).length===1 && Math.abs(logReturns([100,110])[0]-Math.log(1.1))<1e-9, 'V72 log returns');
const calm=Array.from({length:150},(_,i)=>100+Math.sin(i/9)*0.05);
const wild=Array.from({length:150},(_,i)=>100*(1+Math.sin(i*1.7)*0.04));
const vol72=volatilityIndex([{symbol:'BTCUSDT',closes:calm},{symbol:'ETHUSDT',closes:wild},{symbol:'SOLUSDT',closes:[1,2]}]);
assert(vol72.rows[1].index>vol72.rows[0].index && vol72.hottest==='ETHUSDT', 'V72 volatility index ranks wild above calm');
assert(vol72.rows[2].regime==='no data' && vol72.overall>=0 && vol72.overall<=100, 'V72 volatility guards/range');
const liq72=liquidationHeatmap(100000,upCloses);
assert(liq72.ok && liq72.simulated && liq72.rows.length===7 && liq72.magnet.usd>0, 'V72 liquidation heatmap simulated');
assert(liq72.rows[0].longPrice===98000 && liq72.rows[0].shortPrice===102000, 'V72 liquidation levels around price');
assert(liq72.totalLongUsd>0 && liq72.totalShortUsd>0 && !liquidationHeatmap(0,[]).ok, 'V72 liquidation totals/guards');
const fund72=fundingRateSim('BTCUSDT',5,8*3600000*100+1000);
assert(fund72.simulated && fund72.ratePct>=-0.15 && fund72.ratePct<=0.15, 'V72 funding sim clamped');
assert(fund72.nextFundingAt===8*3600000*101 && fund72.msToFunding>0, 'V72 funding next 8h boundary');
assert(Math.abs(fund72.annualizedPct-fund72.ratePct*1095)<0.02, 'V72 funding annualized');
assert(fundingRateSim('BTCUSDT',5,8*3600000*100+1000).ratePct===fund72.ratePct, 'V72 funding deterministic');
const oi72=openInterestSim('BTCUSDT',100000,2,86400000*20000);
assert(oi72.simulated && oi72.oiUsd>1000000000 && oi72.oiCoins>0, 'V72 open interest sim scale');
assert(Math.abs(oi72.longPct+oi72.shortPct-100)<0.2 && oi72.longShortRatio>0, 'V72 OI long/short split');
const whales72=whaleWalletsSim('BTCUSDT',100000,86400000*20000);
assert(whales72.wallets.length===8 && whales72.wallets.every(w=>w.simulated&&w.id.startsWith('whale-BTC-')), 'V72 whale wallets fictional');
assert(whales72.wallets[0].balanceUsd>=whales72.wallets[7].balanceUsd && whales72.totalUsd>0, 'V72 whale wallets sorted/total');
assert(whaleWalletsSim('BTCUSDT',100000,86400000*20000).wallets[0].balanceUsd===whales72.wallets[0].balanceUsd, 'V72 whale wallets deterministic');
assert(defaultV72().symbol==='BTCUSDT' && defaultV72().horizon===24 && defaultV72().watchlist.length===0, 'V72 defaults paper-safe');
assert(shortcutMap()['Alt+V']==='derivs' && shortcutMap()['Alt+P']==='pro', 'V72 shortcuts derivs/pro');


// ---- V73: copy profiles / backtest report / snapshot / performance / goals / compound ----
const prof73=copyTraderProfile({username:'alpha_1',pnlPct:12.345,riskRating:'Medium',
 stats:{closedTrades:20,winRate:60,profitFactor:1.8,maxDrawdownPct:5.25,expectancy:42.5},
 robot:{amount:250,stopLoss:2,takeProfit:5,maxPositions:2,assets:'ALL',leverage:3,cooldownMin:20}},2);
assert(prof73.rank===2 && prof73.pnlPct===12.35 && prof73.winRate===60 && prof73.profitFactor===1.8, 'V73 copy profile stats rounded');
assert(prof73.robot.amount===250 && prof73.robot.leverage===3 && prof73.paperOnly && prof73.statsSource.includes('closed'), 'V73 copy profile robot settings paper-only');
assert(copyTraderProfile({},0).username==='' && copyTraderProfile({riskRating:'Extreme'}).riskRating==='Low', 'V73 copy profile guards');
const btRep={symbol:'BTCUSDT',timeframe:'1h',candles:500,feePct:0.1,slippagePct:0.05,generatedAt:1700000000000,
 robot:{amount:100,stopLoss:2,takeProfit:4,leverage:2},
 result:{totalTrades:10,closedTrades:8,winRate:62.5,totalPnl:321.456,totalPnlPct:3.21,finalValue:10321.46,
  profitFactor:1.9,maxDrawdownPct:4.5,expectancy:40.18,sharpe:1.2,feesPaid:9.5,
  trades:[{index:100,side:'BUY',amount:100,price:90000,reason:'signal',pnl:null},{index:120,side:'SELL',amount:104,price:93600,reason:'take-profit',pnl:4}]}};
const btModel=backtestReportModel(btRep);
assert(btModel.title.includes('V100') && btModel.rows.length===21 && btModel.trades.length===2, 'V73 backtest report model rows/trades');
assert(btModel.rows.find(r=>r[0]==='Total P/L (USD)')[1]===321.46, 'V73 backtest report pnl rounded');
const btHtml=backtestReportHtml(btRep);
assert(btHtml.includes('PAPER MODE ONLY') && btHtml.includes('BTCUSDT') && btHtml.includes('take-profit') && btHtml.includes('not future profit'), 'V73 backtest report HTML printable');
assert(backtestReportHtml({symbol:'<script>x</script>'}).includes('&lt;script&gt;') && reportEscape('<a>"')==='&lt;a&gt;&quot;', 'V73 report HTML escapes input');
const snap73=snapshotModel({username:'mohamed_36',value:11250,startingBalance:10000,cash:5000,openPositions:2,trades:15,
 allocations:[{label:'BTC',value:4000},{label:'Cash',value:5000},{label:'ETH',value:2250},{label:'ZERO',value:0}]});
assert(snap73.pnl===1250 && snap73.pnlPct===12.5 && snap73.paperOnly, 'V73 snapshot pnl');
assert(snap73.allocations.length===3 && snap73.allocations[0].label==='Cash' && Math.abs(snap73.allocations[0].pct-44.4)<0.01, 'V73 snapshot allocations sorted/pct');
const dayMs=86400000, mon73=Date.UTC(2026,11,14); // Monday
const perfTrades=[
 {ts:mon73+3600000,side:'SELL',amount:100,pnl:50},
 {ts:mon73+7200000,side:'SELL',amount:100,pnl:-20},
 {ts:mon73+dayMs,side:'BUY',amount:200,pnl:null},
 {ts:mon73+8*dayMs,side:'SELL',amount:150,pnl:30}];
const perfDaily=performanceReport(perfTrades,'daily');
assert(perfDaily.rows.length===3 && perfDaily.totals.closed===3 && perfDaily.totals.realizedPnl===60, 'V73 daily performance buckets/totals');
assert(perfDaily.rows[0].winRate===50 && perfDaily.rows[0].volume===200, 'V73 daily win rate/volume');
const perfWeekly=performanceReport(perfTrades,'weekly');
assert(perfWeekly.rows.length===2 && perfWeekly.rows[0].period==='2026-12-14' && perfWeekly.rows[0].realizedPnl===30 && perfWeekly.rows[1].period==='2026-12-21', 'V73 weekly Monday buckets');
assert(performanceReport([],'daily').rows.length===0 && performanceReport(perfTrades,'bogus').period==='daily', 'V73 performance guards');
const perfCsv=performanceReportCsv(perfWeekly);
assert(perfCsv.startsWith('period,trades,closed') && perfCsv.includes('"2026-12-14"') && perfCsv.split('\n').length===3, 'V73 performance CSV');
const goal73=goalProgress({name:'Laptop',target:5000,saved:1000,monthly:500,deadline:mon73+10*30.4375*dayMs},mon73);
assert(goal73.pct===20 && goal73.remaining===4000 && goal73.monthsNeeded===8 && goal73.onTrack===true, 'V73 goal progress/months/on-track');
assert(goal73.requiredMonthly===400, 'V73 goal required monthly by deadline');
assert(goalProgress({name:'Done',target:100,saved:150,monthly:0},mon73).done===true, 'V73 goal done');
assert(goalProgress({name:'Stuck',target:100,saved:0,monthly:0},mon73).monthsNeeded===null, 'V73 goal no monthly guard');
const cmp73=compoundGrowth({principal:1000,monthly:0,annualRatePct:10,years:1,compoundsPerYear:1});
assert(cmp73.finalValue===1100 && cmp73.totalInterest===100 && cmp73.rows.length===1, 'V73 compound annual exact');
const cmpMonthly=compoundGrowth({principal:10000,monthly:200,annualRatePct:8,years:10,compoundsPerYear:12});
assert(cmpMonthly.totalContributed===34000 && cmpMonthly.finalValue>cmpMonthly.totalContributed && cmpMonthly.rows.length===10, 'V73 compound monthly contributions');
assert(compoundGrowth({principal:1000,monthly:100,annualRatePct:0,years:2,compoundsPerYear:12}).finalValue===3400, 'V73 compound zero rate');
assert(compoundGrowth({principal:1000,monthly:0,annualRatePct:10,years:99,compoundsPerYear:7}).years===50, 'V73 compound clamps');
assert(defaultV73().reportPeriod==='daily' && defaultV73().goals.length===0 && defaultV73().compound.years===10, 'V73 defaults paper-safe');
assert(shortcutMap()['Alt+R']==='reports', 'V73 shortcut reports');
assert(shortcutMap()['Alt+A']==='academy', 'V74 shortcut academy');

// ---- V75: command palette / notifications / watchlists / screener / calendar / import-export ----
const cmds75=commandCatalog([{id:'dashboard',label:'Dashboard'},{id:'academy',label:'Academy'}],
 [{s:'BTCUSDT',short:'BTC',name:'Bitcoin'},{s:'ETHUSDT',short:'ETH',name:'Ethereum'}]);
assert(cmds75.some(c=>c.id==='view:academy') && cmds75.some(c=>c.id==='coin:BTCUSDT') && cmds75.some(c=>c.id==='action:export'), 'V75 command catalog views/coins/actions');
assert(commandFilter(cmds75,'btc',[])[0].id==='coin:BTCUSDT', 'V75 palette filter finds BTC');
assert(commandFilter(cmds75,'acad',[])[0].id==='view:academy', 'V75 palette filter finds academy');
assert(commandFilter(cmds75,'', ['action:export'])[0].id==='action:export', 'V75 palette recent first on empty query');
assert(commandFilter(cmds75,'zzzzqq',[]).length===0, 'V75 palette no-match empty');
let notifs75=notificationPush([],{id:'a',ts:100,kind:'price',title:'BTC alert',body:'above'},50);
notifs75=notificationPush(notifs75,{id:'b',ts:200,kind:'bogus',title:'Robot',body:'BUY'},50);
notifs75=notificationPush(notifs75,{id:'a',ts:300,kind:'price',title:'BTC alert 2',body:'again'},50);
assert(notifs75.length===2 && notifs75[0].id==='a' && notifs75[1].kind==='system', 'V75 notifications dedupe/newest-first/kind guard');
assert(notificationUnread(notifs75)===2 && notificationUnread(notificationMarkRead(notifs75,'a'))===1, 'V75 notification unread + mark one read');
assert(notificationUnread(notificationMarkRead(notifs75))===0, 'V75 notification mark all read');
assert(notificationPush(notifs75,{id:'c',ts:400,title:'x'},2).length===2, 'V75 notification cap');
let lists75=defaultV75().watchlists;
lists75=watchlistToggle(lists75,'main','SOLUSDT');
assert(lists75[0].symbols.includes('SOLUSDT') && lists75[0].symbols.length===3, 'V75 watchlist star adds coin');
lists75=watchlistToggle(lists75,'main','SOLUSDT');
assert(!lists75[0].symbols.includes('SOLUSDT'), 'V75 watchlist star removes coin');
assert(watchlistToggle(lists75,'main','FAKEUSDT')[0].symbols.length===2, 'V75 watchlist rejects unknown symbol');
lists75=watchlistCreate(lists75,'Dip Watch!');
assert(lists75.length===3 && lists75[2].id==='dip-watch' && lists75[2].name==='Dip Watch!', 'V75 watchlist create slug');
assert(watchlistCreate(lists75,'Dip Watch')[3].id==='dip-watch-2', 'V75 watchlist create unique id');
assert(watchlistDelete(lists75,'dip-watch').length===2, 'V75 watchlist delete');
assert(watchlistDelete([lists75[0]],'main').length===1, 'V75 watchlist keeps at least one');
const scrRows=[{symbol:'BTCUSDT',price:100000,change:5,rsi:62,signal:'BUY BIAS',watchlisted:true},
 {symbol:'ETHUSDT',price:3000,change:-3,rsi:28,signal:'HOLD',watchlisted:true},
 {symbol:'SOLUSDT',price:200,change:12,rsi:78,signal:'SELL BIAS',watchlisted:false}];
assert(screenerRun(scrRows,{})[0].symbol==='SOLUSDT', 'V75 screener default sort change desc');
assert(screenerRun(scrRows,{minChange:0}).length===2, 'V75 screener min change filter');
assert(screenerRun(scrRows,{maxRsi:70}).length===2 && screenerRun(scrRows,{signal:'HOLD'})[0].symbol==='ETHUSDT', 'V75 screener RSI + signal filters');
assert(screenerRun(scrRows,{onlyWatchlist:true,sort:'rsiAsc'})[0].symbol==='ETHUSDT', 'V75 screener watchlist-only + RSI sort');
assert(screenerRun(scrRows,{minChange:50}).length===0 && screenerRun(null,{}).length===0, 'V75 screener empty guards');
const cal75=calendarEventsSimulated(Date.UTC(2026,11,19,12));
assert(cal75.length===8 && cal75.every(e=>e.simulated===true && /simulated|practice/i.test(e.title+e.note)), 'V75 calendar all clearly simulated');
assert(cal75[0].ts<cal75[7].ts && calendarFilter(cal75,'macro',Date.UTC(2026,11,19)).every(e=>e.category==='macro'), 'V75 calendar sorted + category filter');
assert(calendarFilter(cal75,'all',Date.UTC(2027,5,1)).length===0, 'V75 calendar past events filtered');
const exp75=portfolioExportModel({cash:9000,trades:[{side:'BUY'}]},1700000000000);
assert(exp75.app==='QUANT EXTREME AI' && exp75.version==='V100' && exp75.paperOnly===true, 'V80 export model paper-only V80');
const imp75=portfolioImportParse(JSON.stringify(exp75));
assert(imp75.ok && imp75.portfolio.cash===9000 && imp75.version==='V100', 'V75 import round-trip');
assert(!portfolioImportParse('not json').ok && !portfolioImportParse('{"app":"OTHER","paperOnly":true,"portfolio":{"cash":1}}').ok, 'V75 import rejects bad JSON / foreign app');
assert(!portfolioImportParse(JSON.stringify({app:'QUANT EXTREME AI',paperOnly:false,portfolio:{cash:1}})).ok, 'V75 import refuses non-paper export');
assert(!portfolioImportParse(JSON.stringify({app:'QUANT EXTREME AI',paperOnly:true,portfolio:{cash:-5}})).ok, 'V75 import refuses invalid cash');
const impProto=portfolioImportParse('{"app":"QUANT EXTREME AI","paperOnly":true,"portfolio":{"cash":100,"__proto__":{"polluted":true},"trades":[]}}');
assert(impProto.ok && !Object.prototype.hasOwnProperty.call(impProto.portfolio,'__proto__') && !({}).polluted, 'V75 import strips __proto__');
assert(defaultV75().watchlists.length===2 && defaultV75().screener.sort==='changeDesc', 'V75 defaults paper-safe');
assert(shortcutMap()['Alt+W']==='workspace', 'V75 shortcut workspace');

// ---- V76: multi-chart / depth chart / tape speed / footprint / volume + market profiles ----
const ohlc76=Array.from({length:60},(_,i)=>({t:1700000000000+i*3600000,o:100+i,h:102+i,l:99+i,c:101+i,v:1000+i*10}));
const cells76=multiChartModel(['BTCUSDT','ETHUSDT','BTCUSDT','FAKEUSDT','SOLUSDT','BNBUSDT','XRPUSDT'],
 {BTCUSDT:ohlc76,ETHUSDT:ohlc76.map(c=>({...c,o:c.o/10,h:c.h/10,l:c.l/10,c:c.c/10}))},
 {BTCUSDT:165},{BTCUSDT:2.5});
assert(cells76.length===4 && cells76[0].symbol==='BTCUSDT' && cells76[2].symbol==='SOLUSDT', 'V76 multi-chart 4 cells, dupes/fakes dropped');
assert(cells76[0].last===165 && cells76[0].changePct===2.5 && cells76[0].points.length===60 && cells76[0].high===161 && cells76[0].low===99, 'V76 multi-chart last/change/points/range');
assert(multiChartModel(null,null,null,null).length===0 && multiChartModel(['BTCUSDT'],{},{},{} )[0].candles===0, 'V76 multi-chart empty guards');
const depth76=depthChartModel({bids:[{price:99,qty:2},{price:100,qty:1},{price:98,qty:5}],asks:[{price:102,qty:1},{price:101,qty:3}]});
assert(depth76.bestBid===100 && depth76.bestAsk===101 && depth76.mid===100.5 && depth76.spread===1, 'V76 depth best/mid/spread');
assert(depth76.bidTotal===8 && depth76.askTotal===4 && Math.abs(depth76.imbalancePct-33.333)<0.01, 'V76 depth cumulative + imbalance');
assert(depth76.bidWall.price===98 && depth76.askWall.price===101 && depth76.bids[2].cum===8, 'V76 depth walls + cumulative points');
assert(depthChartModel(null).spread===null && depthChartModel({bids:[],asks:[]}).imbalancePct===0, 'V76 depth empty guards');
const now76=1700003600000;
const tape76=tapeSpeedModel([
 {price:100,qty:1,time:now76-50000,side:'BUY'},{price:101,qty:2,time:now76-30000,side:'BUY'},
 {price:99,qty:1,time:now76-10000,side:'SELL'},{price:50,qty:9,time:now76-120000,side:'BUY'},
 {price:0,qty:1,time:now76,side:'BUY'}],now76,60);
assert(tape76.count===3 && tape76.buyCount===2 && tape76.sellCount===1 && tape76.perMin===3, 'V76 tape window filter + counts');
assert(tape76.buyUsd===302 && tape76.sellUsd===99 && tape76.pressurePct>50 && tape76.largest.notional===202, 'V76 tape pressure + largest print');
assert(Math.abs(tape76.vwap-100.25)<0.01 && tape76.avgIntervalMs===20000 && tape76.label==='CALM', 'V76 tape VWAP/interval/label');
const frenzy76=tapeSpeedModel(Array.from({length:130},(_,i)=>({price:10,qty:1,time:now76-i*400,side:'BUY'})),now76,60);
assert(frenzy76.label==='FRENZY' && tapeSpeedModel([],now76,60).label==='QUIET', 'V76 tape speed labels');
const fp76=footprintCandles(ohlc76,8,6);
assert(fp76.simulated===true && fp76.candles.length===6 && fp76.candles[0].rows.length===8, 'V76 footprint simulated, candles x rows');
const fpVol=fp76.candles[5].rows.reduce((a,r)=>a+r.total,0);
assert(Math.abs(fpVol-ohlc76[59].v)<0.001, 'V76 footprint rows sum to real candle volume');
assert(fp76.candles.every(c=>c.delta>0) && fp76.totalDelta>0, 'V76 footprint up-candles positive delta');
const fpDown=footprintCandles([{t:1,o:110,h:111,l:99,c:100,v:1000}],8,1);
assert(fpDown.candles[0].delta<0 && fpDown.candles[0].pocRow>=0 && fpDown.candles[0].rows.every(r=>r.bid>=0&&r.ask>=0), 'V76 footprint down-candle negative delta');
assert(footprintCandles([],8,6).candles.length===0 && footprintCandles(ohlc76,99,99).candles.length===24, 'V76 footprint guards/clamps');
const vp76=volumeProfile(ohlc76,24,70);
assert(vp76.bins.length===24 && vp76.poc>vp76.val && vp76.poc<vp76.vah && vp76.coveredPct>=70, 'V76 volume profile POC inside value area');
assert(Math.abs(vp76.totalVolume-ohlc76.reduce((a,c)=>a+c.v,0))<1, 'V76 volume profile conserves volume');
assert(vp76.bins.filter(b=>b.isPoc).length===1 && vp76.bins.some(b=>b.inValueArea), 'V76 volume profile POC/VA flags');
const vpFlat=volumeProfile([{t:1,o:100,h:100,l:100,c:100,v:10}],24,70);
assert(vpFlat.bins.length===0 && vpFlat.poc===null && volumeProfile([],24,70).totalVolume===0, 'V76 volume profile flat/empty guards');
const mp76=marketProfile(ohlc76,24,70);
assert(mp76.bins.length===24 && mp76.totalTpo>60 && mp76.poc>=mp76.val && mp76.poc<=mp76.vah, 'V76 market profile TPO + POC in value area');
assert(['P-shape','b-shape','Normal / balanced'].includes(mp76.shape) && mp76.initialBalance.high===103 && mp76.initialBalance.low===99, 'V76 market profile shape + initial balance');
const mpB=marketProfile(Array.from({length:30},(_,i)=>({t:i,o:100,h:101,l:99,c:100,v:10})).concat([{t:99,o:100,h:130,l:100,c:129,v:10}]),20,70);
assert(mpB.shape==='b-shape' && mpB.singlePrints>0, 'V76 market profile b-shape + single prints');
assert(marketProfile([],24,70).shape==='—' && defaultV76().gridSymbols.length===4 && defaultV76().valueAreaPct===70, 'V76 market profile empty guard + defaults');
assert(shortcutMap()['Alt+C']==='charts', 'V76 shortcut charts');
assert(commandCatalog([{id:'charts',label:'Charts Pro'}],[]).some(c=>c.id==='action:charts'), 'V76 command catalog charts action');


// ---- V77: chart patterns / S-R / Fibonacci / Elliott sim / harmonics / candlestick scanner ----
const path77=(pivots,leg=6)=>{
 const rows=[];let t=1700000000000;
 for(let s=0;s<pivots.length-1;s++)for(let i=0;i<leg;i++){
  const a=pivots[s],b=pivots[s+1],o=a+(b-a)*i/leg,c=a+(b-a)*(i+1)/leg;
  rows.push({t:t+=3600000,o,h:Math.max(o,c)+0.05,l:Math.min(o,c)-0.05,c,v:1000});
 }
 return rows;
};
const hs77=path77([90,100,92,112,93,101,94]);
const swings77=swingPoints(hs77,3);
assert(swings77.length===5 && swings77.map(p=>p.kind).join('')==='HLHLH' && Math.abs(swings77[2].price-112.05)<0.01, 'V77 swing points alternating fractals');
assert(swingPoints([],3).length===0 && swingPoints(hs77,99).length>=0 && defaultV77().swingStrength===3, 'V77 swing guards + defaults');
const hsPat=detectChartPatterns(hs77,{swingStrength:3,minConfidence:0});
assert(hsPat.some(p=>p.name==='Head & Shoulders'&&p.bias==='bearish'&&p.confidence>=70), 'V77 head & shoulders detected bearish');
assert(Math.abs(hsPat.find(p=>p.name==='Head & Shoulders').neckline-92.45)<0.01, 'V77 H&S neckline from troughs');
const ihsPat=detectChartPatterns(path77([110,100,108,88,107,99,106]),{swingStrength:3});
assert(ihsPat.some(p=>p.name==='Inverse Head & Shoulders'&&p.bias==='bullish'), 'V77 inverse head & shoulders bullish');
const dtPat=detectChartPatterns(path77([90,110,100,110.5,99]),{swingStrength:3});
assert(dtPat[0].name==='Double Top'&&dtPat[0].status==='confirmed'&&dtPat[0].target<100, 'V77 double top confirmed + measured target');
const dbPat=detectChartPatterns(path77([110,90,100,89.5,101]),{swingStrength:3});
assert(dbPat.some(p=>p.name==='Double Bottom'&&p.bias==='bullish'&&p.target>110), 'V77 double bottom bullish + target');
const ascPat=detectChartPatterns(path77([90,110,95,110,100,110,104,108]),{swingStrength:3});
assert(ascPat.some(p=>p.name==='Ascending Triangle'&&p.bias==='bullish'), 'V77 ascending triangle flat highs rising lows');
const descPat=detectChartPatterns(path77([110,90,105,90,100,90,96,92]),{swingStrength:3});
assert(descPat.some(p=>p.name==='Descending Triangle'&&p.bias==='bearish'), 'V77 descending triangle flat lows falling highs');
const symPat=detectChartPatterns(path77([90,115,95,110,100,106,102,104]),{swingStrength:3});
assert(symPat.some(p=>p.name==='Symmetrical Triangle'), 'V77 symmetrical triangle converging slopes');
assert(detectChartPatterns(hs77,{swingStrength:3,minConfidence:99}).length===0 && detectChartPatterns([],{}).length===0, 'V77 pattern min-confidence + empty guards');
const sr77=supportResistance(path77([100,110,100,110,100,105]),6,3);
assert(sr77.levels.length===2 && sr77.nearestSupport.touches===2 && sr77.nearestResistance.touches===2, 'V77 S/R clusters touches');
assert(Math.abs(sr77.nearestSupport.price-99.95)<0.01 && Math.abs(sr77.nearestResistance.price-110.05)<0.01 && sr77.nearestSupport.distancePct<0, 'V77 S/R nearest support/resistance + distance');
assert(supportResistance([],6,3).levels.length===0 && supportResistance(path77([100,110,100,110,100,105]),1,3).levels.length===1, 'V77 S/R empty guard + level cap');
const fib77=fibonacciLevels(path77([100,200,150]),'auto');
assert(fib77.direction==='up' && fib77.levels.length===7 && Math.abs(fib77.levels[3].price-150)<0.1, 'V77 Fibonacci auto up + 50% level');
assert(Math.abs(fib77.levels[4].price-138.2)<0.2 && fib77.extensions.length===4 && fib77.extensions[2].price>260, 'V77 Fibonacci 61.8% + extensions beyond high');
assert(fib77.nearest.label==='50%' && fibonacciLevels(path77([200,100,150]),'auto').direction==='down', 'V77 Fibonacci nearest + auto down');
assert(fibonacciLevels([], 'auto').levels.length===0 && fibonacciLevels(path77([100,200,150]),'down').direction==='down', 'V77 Fibonacci guards + forced direction');
const ell77=elliottWaveCount(path77([100,120,110,145,130,160,150]),3);
assert(ell77.simulated===true && ell77.currentWave==='5' && ell77.bias==='bullish', 'V77 Elliott simulated impulse count to wave 5');
assert(ell77.labels.map(l=>l.label).join('')==='012345' && ell77.checks.every(c=>c.ok) && ell77.invalidation<100, 'V77 Elliott labels + rule checks + invalidation');
assert(ell77.nextExpected.includes('Wave A') && elliottWaveCount([],3).currentWave==='—', 'V77 Elliott next wave + empty guard');
const gart77=harmonicPatterns(path77([100,200,138.2,176.4,121.4,130]),3);
assert(gart77.best&&gart77.best.name==='Gartley'&&gart77.best.score>=95&&gart77.best.bias==='bullish', 'V77 harmonic Gartley ratio match bullish');
assert(Math.abs(gart77.ratios.abXa-0.618)<0.01 && Math.abs(gart77.ratios.adXa-0.786)<0.01 && Math.abs(gart77.best.prz-121.35)<0.1, 'V77 harmonic ratios + PRZ at D');
assert(harmonicPatterns([],3).best===null && gart77.alternatives.length===4, 'V77 harmonic empty guard + alternatives ranked');
assert(candlestickPatterns([{t:1,o:100,h:101,l:99,c:90,v:1},{t:2,o:89,h:102,l:88,c:101,v:1}]).some(p=>p.name==='Bullish Engulfing'&&p.age===0), 'V77 candlestick bullish engulfing');
assert(candlestickPatterns([{t:1,o:100,h:105,l:95,c:100.2,v:1}]).some(p=>p.name==='Doji'), 'V77 candlestick doji');
assert(candlestickPatterns([{t:1,o:100,h:101,l:90,c:100.8,v:1}]).some(p=>p.name==='Hammer'&&p.bias==='bullish'), 'V77 candlestick hammer');
assert(candlestickPatterns([{t:1,o:110,h:111,l:99,c:100,v:1},{t:2,o:99,h:101,l:98,c:100,v:1},{t:3,o:101,h:112,l:100,c:111,v:1}]).some(p=>p.name==='Morning Star'), 'V77 candlestick morning star');
assert(candlestickPatterns([{t:1,o:90,h:91,l:89,c:100,v:1},{t:2,o:100,h:101,l:99,c:110,v:1},{t:3,o:110,h:121,l:109,c:120,v:1}]).some(p=>p.name==='Three White Soldiers'), 'V77 candlestick three white soldiers');
assert(candlestickPatterns([]).length===0, 'V77 candlestick empty guard');
const scan77=patternScanner({BTCUSDT:path77([110,90,100,89.5,101]),ETHUSDT:path77([90,110,100,110.5,99])},['BTCUSDT','ETHUSDT'],{swingStrength:3});
assert(scan77.length===2 && scan77.find(r=>r.symbol==='BTCUSDT').bias==='bullish' && scan77.find(r=>r.symbol==='ETHUSDT').bias==='bearish', 'V77 pattern scanner signed bias per coin');
assert(scan77.every(r=>r.top!=='—') && patternScanner({},['BTCUSDT'],{} )[0].score===0, 'V77 pattern scanner top pattern + empty guard');
assert(shortcutMap()['Alt+F']==='patterns', 'V77 shortcut patterns');
assert(commandCatalog([{id:'patterns',label:'Patterns'}],[]).some(c=>c.id==='action:patterns'), 'V77 command catalog patterns action');


// ---- V78: Quant ML — neural net, genetic, Monte Carlo, walk-forward, regime HMM, Kelly ----
const series78=(n,driftFn,seed0)=>{
 const rows=[];let p=100,seed=seed0||7;
 const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
 for(let i=0;i<n;i++){
  const o=p;p*=Math.exp(driftFn(i)+(rnd()-0.5)*0.02);
  rows.push({t:1700000000000+i*3600000,o,h:Math.max(o,p)*1.002,l:Math.min(o,p)*0.998,c:p,v:1000+rnd()*500});
 }
 return rows;
};
const candles78=series78(250,i=>i<120?0.0015:-0.001,7);
assert(defaultV78().hidden===8 && defaultV78().mcPaths===1000 && defaultV78().kellyFraction===0.5, 'V78 defaults');
const rngA=rng78(42),rngB=rng78(42);
assert(rngA()===rngB() && rngA()===rngB() && percentile78([1,2,3,4,5],50)===3, 'V78 seeded RNG deterministic + percentile');
const feat78=nnFeatures78(candles78,100);
assert(feat78.length===8 && feat78.every(v=>v>=-3&&v<=3) && nnFeatures78(candles78,5)===null, 'V78 NN features scaled + warmup guard');
const nn78=trainNeuralNet78(candles78,{hidden:8,epochs:60,seed:42});
assert(nn78.ok && nn78.samples===219 && nn78.trainSamples+nn78.testSamples===219, 'V78 neural net trains on chronological split');
assert(nn78.finalLoss<nn78.initialLoss && nn78.lossHistory.length===60, 'V78 neural net loss decreases over epochs');
assert(nn78.testAccuracy>=0 && nn78.testAccuracy<=1 && nn78.baselineAccuracy>=0 && nn78.probability>0 && nn78.probability<1, 'V78 neural net accuracy vs baseline + probability');
assert(Math.abs(predictNeuralNet78(nn78.model,feat78)-predictNeuralNet78(nn78.model,feat78))<1e-12 && trainNeuralNet78([],{}).ok===false, 'V78 NN predict deterministic + empty guard');
const fit78=genomeFitness78(candles78,{rsiBuy:40,rsiSell:65,emaFast:9,emaSlow:26,stopLoss:2,takeProfit:4,maxHold:20});
assert(Number.isFinite(fit78.fitness) && fit78.genome.rsiBuy===40 && genomeFitness78([],{}).fitness===-999, 'V78 genome fitness + empty guard');
const ga78=evolveGenetic78(candles78,{popSize:24,generations:12,seed:42});
const ga78b=evolveGenetic78(candles78,{popSize:24,generations:12,seed:42});
assert(ga78.ok && ga78.history.length===12 && ga78.best.fitness===ga78b.best.fitness, 'V78 genetic evolution deterministic by seed');
assert(ga78.history[11].bestFitness>=ga78.history[0].bestFitness-1e-9 && ga78.bestGenome.rsiSell>ga78.bestGenome.rsiBuy, 'V78 genetic elitism keeps best + sane genome');
assert(evolveGenetic78([],{}).ok===false && sanitizeGenome78({rsiBuy:999}).rsiBuy===50, 'V78 genetic guard + genome clamps');
const mc78=monteCarlo78(candles78,{paths:1000,horizon:90,seed:42});
const mc78b=monteCarlo78(candles78,{paths:1000,horizon:90,seed:42});
assert(mc78.ok && mc78.medianFinal===mc78b.medianFinal && mc78.p5<mc78.medianFinal && mc78.medianFinal<mc78.p95, 'V78 Monte Carlo deterministic + percentile ordering');
assert(mc78.probProfit>0 && mc78.probProfit<1 && mc78.samplePaths.length===12 && mc78.samplePaths[0].length===91, 'V78 Monte Carlo probabilities + sample paths');
assert(monteCarlo78(candles78,{paths:200,horizon:30,seed:1,method:'bootstrap'}).method==='bootstrap' && monteCarlo78([],{}).ok===false, 'V78 Monte Carlo bootstrap + empty guard');
const wf78=walkForward78(candles78,{folds:4});
assert(wf78.ok && wf78.foldCount===4 && wf78.folds.length===4 && wf78.folds[0].trainBars<wf78.folds[3].trainBars, 'V78 walk-forward expanding train folds');
assert(wf78.folds.every(f=>f.testBars>0 && f.params.rsiBuy>=30) && Number.isFinite(wf78.oosPnlPct), 'V78 walk-forward OOS results per fold');
assert(walkForward78(candles78.slice(0,50),{folds:4}).ok===false, 'V78 walk-forward short-data guard');
const rg78=regimeSwitching78(candles78);
assert(rg78.ok && rg78.states.length===249 && Math.abs(rg78.currentProbs[0]+rg78.currentProbs[1]-1)<1e-6, 'V78 regime HMM states + current probabilities sum to 1');
assert(rg78.regimes[0].meanReturnPct>rg78.regimes[1].meanReturnPct && rg78.currentRegime==='Bear / volatile', 'V78 regime labels bull above bear + detects late bear segment');
assert(Math.abs(rg78.transition[0][0]+rg78.transition[0][1]-1)<1e-6 && rg78.recentStates.length===60 && regimeSwitching78([]).ok===false, 'V78 regime transition rows + recent states + guard');
const kelly78=kellyFromStats78({winRate:0.55,avgWin:150,avgLoss:100,fraction:0.5});
assert(Math.abs(kelly78.fullKelly-0.25)<1e-9 && Math.abs(kelly78.appliedKelly-0.125)<1e-9 && kelly78.expectedGrowthPerTrade>0, 'V78 Kelly fraction from trade stats');
assert(kellyFromStats78({winRate:0.4,avgWin:100,avgLoss:100}).fullKelly===0, 'V78 Kelly no-edge says do not bet');
const kp78=kellyPortfolio78([{symbol:'BTCUSDT',muPct:0.2,volPct:2},{symbol:'ETHUSDT',muPct:0.1,volPct:3},{symbol:'DOGEUSDT',muPct:-0.1,volPct:5}],{fraction:0.5});
assert(kp78.weights[0].symbol==='BTCUSDT' && kp78.weights[0].weight<=0.4 && Math.abs(kp78.cashWeight-0.5)<1e-9, 'V78 Kelly portfolio weights capped + cash remainder');
assert(kp78.weights.find(w=>w.symbol==='DOGEUSDT').weight===0 && kellyPortfolio78([],{}).cashWeight===1, 'V78 Kelly portfolio zero for negative drift + empty guard');
assert(shortcutMap()['Alt+Q']==='quant', 'V78 shortcut quant ML');
assert(commandCatalog([{id:'quant',label:'Quant ML'}],[]).some(c=>c.id==='action:quant'), 'V78 command catalog quant action');


// ---- V79: DeFi Sim dashboard/pools/farms, bridge, DEX swap, NFT sniper, gas, wallet connect ----
const prices79={BTCUSDT:100000,ETHUSDT:3000,SOLUSDT:200,BNBUSDT:600,XRPUSDT:2,ADAUSDT:1,DOGEUSDT:0.3,SHIBUSDT:0.00002};
const v79d=defaultV79();
assert(v79d.balances.ethereum.USDT===8000 && v79d.walletConnected===false && defiChains79().length===5 && defiPools79().length===8, 'V79 defaults: simulated balances, 5 chains, 8 pools');
const dash79=defiDashboard79(v79d,1700000000000,prices79);
assert(dash79.totalTvlUsd>1800000000 && dash79.weightedAprPct>3 && dash79.weightedAprPct<15 && dash79.farms.length===2 && dash79.topPool.id==='eth-staking-sim', 'V79 DeFi dashboard TVL + weighted APR + farms + top pool');
assert(dash79.suppliedUsd===0 && dash79.walletUsd>13000 && dash79.simulated===true, 'V79 dashboard wallet value from simulated balances');
assert(defiDeposit79(v79d,'eth-usdt-lp',500,1000).ok===false, 'V79 deposit blocked before simulated wallet connect');
const conn79=simWalletConnect79('Paper wallet','abcdef0123456789abcdef0123456789abcdef01','ethereum',1000);
assert(conn79.ok && /^0x[0-9a-f]{40}$/.test(conn79.walletAddress) && conn79.simulated===true, 'V79 wallet connect simulation makes fake address');
assert(simWalletConnect79('x','zz','mars',0).chain==='ethereum' && /^0x[0-9a-f]{40}$/.test(simWalletConnect79('x','','bnb',0).walletAddress), 'V79 wallet connect chain whitelist + padded address');
assert(simSignMessage79(conn79.walletAddress,'hello')===simSignMessage79(conn79.walletAddress,'hello') && simSignMessage79(conn79.walletAddress,'hello').startsWith('0xsim'), 'V79 simulated signature deterministic fake hash');
let v79={...defaultV79(),walletConnected:true,walletLabel:conn79.walletLabel,walletAddress:conn79.walletAddress};
const dep79=defiDeposit79(v79,'sol-usdt-farm',400,1700000000000);
assert(dep79.ok && dep79.v79.balances.solana.USDT===100 && dep79.v79.poolPositions[0].amountUsd===400, 'V79 farm deposit deducts simulated USDT on pool chain');
assert(defiDeposit79(v79,'eth-usdt-lp',999999,0).ok===false && defiDeposit79(v79,'nope',10,0).ok===false, 'V79 deposit guards: balance + unknown pool');
const later79=1700000000000+30*86400000;
const reward79=farmReward79(dep79.v79.poolPositions[0],defiPools79().find(p=>p.id==='sol-usdt-farm'),later79);
assert(Math.abs(reward79-400*0.238*30/365)<1e-9, 'V79 farm reward accrual APR x days');
const claim79=defiClaim79(dep79.v79,'sol-usdt-farm',later79);
assert(claim79.ok && Math.abs(claim79.rewardUsd-reward79)<1e-9 && claim79.v79.balances.solana.USDT>100, 'V79 claim rewards to simulated balance');
const wd79=defiWithdraw79(claim79.v79,'sol-usdt-farm',null,later79+86400000);
assert(wd79.ok && wd79.amountUsd===400 && wd79.v79.poolPositions.length===0 && wd79.v79.balances.solana.USDT>500, 'V79 withdraw all returns principal + reward, closes position');
const bq79=bridgeQuote79({fromChain:'ethereum',toChain:'arbitrum',token:'USDT',amount:1000},prices79);
assert(bq79.ok && bq79.feeBps===26 && Math.abs(bq79.feeUsd-2.6)<1e-9 && bq79.received<1000 && bq79.etaMin===20, 'V79 bridge quote fee bps + gas + ETA');
assert(bridgeQuote79({fromChain:'ethereum',toChain:'ethereum',token:'USDT',amount:100},prices79).ok===false && bridgeQuote79({fromChain:'ethereum',toChain:'bnb',token:'USDT',amount:1},prices79).ok===false, 'V79 bridge guards: same chain + minimum');
const br79=executeBridge79(v79,bq79,1700000000000);
assert(br79.ok && br79.v79.balances.ethereum.USDT===7000 && Math.abs(br79.v79.balances.arbitrum.USDT-(1000+bq79.received))<1e-9 && br79.v79.bridgeHistory.length===1, 'V79 bridge execute moves simulated balances + history');
assert(executeBridge79(defaultV79(),bq79,0).ok===false && executeBridge79(v79,bridgeQuote79({fromChain:'polygon',toChain:'bnb',token:'USDT',amount:9999},prices79),0).ok===false, 'V79 bridge execute guards: connect + balance');
const amm79=ammQuote79({reserveIn:1000000,reserveOut:333.333,amountIn:3000,feePct:0.3,slippagePct:0.5});
assert(amm79.ok && amm79.amountOut<1 && amm79.amountOut>0.98 && amm79.minReceived<amm79.amountOut && amm79.priceImpactPct>0, 'V79 AMM constant-product quote + impact + min received');
assert(ammQuote79({reserveIn:0,reserveOut:10,amountIn:1}).ok===false && ammQuote79({reserveIn:10,reserveOut:10,amountIn:0}).ok===false, 'V79 AMM guards');
const sq79=dexSwapQuote79(v79,{chain:'ethereum',tokenIn:'USDT',tokenOut:'ETH',amountIn:3000,slippagePct:0.5},prices79);
assert(sq79.ok && sq79.amountOut>0.99 && sq79.amountOut<1 && sq79.poolName.includes('ETH') && sq79.balanceIn===8000, 'V79 DEX swap quote from simulated pool reserves');
assert(dexSwapQuote79(v79,{chain:'ethereum',tokenIn:'ETH',tokenOut:'ETH',amountIn:1},prices79).ok===false, 'V79 DEX same-token guard');
const sw79=executeDexSwap79(v79,sq79,1700000000000);
assert(sw79.ok && sw79.v79.balances.ethereum.USDT===5000 && sw79.v79.balances.ethereum.ETH>1.49 && sw79.v79.swapHistory.length===1, 'V79 DEX execute settles simulated balances + history');
assert(executeDexSwap79(v79,dexSwapQuote79(v79,{chain:'ethereum',tokenIn:'USDT',tokenOut:'ETH',amountIn:999999},prices79),0).ok===false, 'V79 DEX execute balance guard');
const listings79=simulatedNftListings([],[],24);
const sn79=nftSniper79(listings79,{rarity:'common',maxPriceQex:100000,minPower:0},[]);
assert(sn79.scanned===listings79.length && sn79.matched===listings79.length && sn79.rows[0].score>=sn79.rows[sn79.rows.length-1].score && sn79.rows.every(r=>r.fairValueQex>0), 'V79 NFT sniper scans + ranks by score with fair value');
const snRare79=nftSniper79(listings79,{rarity:'legendary',maxPriceQex:100000,minPower:0},[]);
assert(snRare79.rows.every(r=>r.rarity==='legendary'), 'V79 NFT sniper rarity filter');
const cheap79=nftSniper79([{id:'x',tokenId:1,priceQex:10,seller:'simulated-seller'}],{rarity:'common',maxPriceQex:400,minPower:0},[]);
assert(cheap79.best.discountPct>50 && cheap79.best.verdict.includes('SNIPE'), 'V79 NFT sniper discount verdict');
assert(nftSniper79(listings79,{rarity:'common',maxPriceQex:100000,minPower:0},listings79.map(l=>l.tokenId)).matched===0, 'V79 NFT sniper excludes owned');
assert(nftFairValue79(1)>0 && nftFairValue79(777)>0, 'V79 NFT fair value formula');
const gas79=gasTracker79(1700000000000,{BTCUSDT:2,ETHUSDT:-3},prices79);
assert(gas79.rows.length===5 && gas79.rows.every(r=>r.slow<r.standard&&r.standard<r.fast&&r.congestionPct>=18&&r.congestionPct<=98), 'V79 gas tracker slow/standard/fast + congestion');
assert(gas79.ethStandardGwei>10 && gas79.cheapest.swapCostUsd<=gas79.rows[0].swapCostUsd && gasTracker79(1700000000000,{BTCUSDT:2,ETHUSDT:-3},prices79).ethStandardGwei===gas79.ethStandardGwei, 'V79 gas tracker deterministic bucket + cheapest chain');
const san79=sanitizeV79({chain:'mars',walletConnected:true,walletAddress:'not-an-address',balances:{ethereum:{USDT:-5,ETH:2,FAKE:9}},poolPositions:[{poolId:'eth-usdt-lp',amountUsd:100},{poolId:'fake',amountUsd:50}],sniper:{rarity:'mythic',maxPriceQex:1,minPower:500,watchIds:[1,1,9999,'x']},gasAlertGwei:9999});
assert(san79.chain==='ethereum' && san79.walletConnected===false && san79.balances.ethereum.USDT===0 && san79.balances.ethereum.ETH===2, 'V79 sanitize chain/wallet/balances');
assert(san79.poolPositions.length===1 && san79.sniper.rarity==='rare' && san79.sniper.maxPriceQex===10 && san79.sniper.minPower===100 && JSON.stringify(san79.sniper.watchIds)==='[1]' && san79.gasAlertGwei===500, 'V79 sanitize pools/sniper/gas clamps');
assert(shortcutMap()['Alt+G']==='defi', 'V79 shortcut DeFi Sim');
assert(commandCatalog([{id:'defi',label:'DeFi Sim'}],[]).some(c=>c.id==='action:defi'), 'V79 command catalog defi action');

// ---- V80: AI Coach daily review, habits, journal insights, attribution, BTC benchmark, export all ----
const now80=Date.UTC(2026,11,19,12,0,0);
const trades80=[
 {id:'a',ts:now80-3600000,s:'BTCUSDT',side:'BUY',amount:500,price:90000,pnl:null,source:'manual',note:'plan breakout',tags:['breakout','plan']},
 {id:'b',ts:now80-1800000,s:'BTCUSDT',side:'SELL',amount:540,price:97200,pnl:40,source:'manual',note:'followed plan patient',tags:['breakout']},
 {id:'c',ts:now80-900000,s:'ETHUSDT',side:'SELL',amount:300,price:3000,pnl:-15,source:'robot',note:'fomo entry',tags:['fomo']},
 {id:'d',ts:now80-86400000,s:'SOLUSDT',side:'SELL',amount:200,price:200,pnl:25,source:'robot',note:'',tags:['trend']},
];
const rev80=coachDailyReview80(trades80,now80,75);
assert(rev80.date==='2026-12-19' && rev80.trades===3 && rev80.closed===2 && rev80.pnl===25 && rev80.winRate===50, 'V80 coach daily review counts today only');
assert(rev80.score>=0 && rev80.score<=100 && ['A','B','C','D','F'].includes(rev80.grade) && rev80.focus.length>0 && rev80.paperOnly===true, 'V80 coach grade/score/focus');
const revEmpty80=coachDailyReview80([],now80,100);
assert(revEmpty80.trades===0 && revEmpty80.strengths[0].includes('patience'), 'V80 coach empty day = patience');
const over80=coachDailyReview80(Array.from({length:15},(_,i)=>({ts:now80-i*60000,s:'BTCUSDT',side:'SELL',amount:100,price:1,pnl:-5,source:'manual'})),now80,0);
assert(over80.mistakes.some(m=>m.includes('Overtrading')) && over80.maxLossStreak===15 && over80.grade==='F', 'V80 coach overtrading + loss streak flagged');
let v80=defaultV80();
assert(habitDefs80().length===8 && allHabits80(v80).length===8, 'V80 habit defaults');
let tog80=habitToggle80(v80,'plan',now80); v80=tog80.v80;
assert(tog80.ok && tog80.done===true && v80.checks['2026-12-19'].includes('plan'), 'V80 habit toggle on');
tog80=habitToggle80(v80,'plan',now80); v80=tog80.v80;
assert(tog80.done===false && !v80.checks['2026-12-19'], 'V80 habit toggle off');
assert(habitToggle80(v80,'nope',now80).ok===false, 'V80 habit unknown guard');
v80.checks={'2026-12-19':['plan','risk'],'2026-12-18':['plan'],'2026-12-17':['plan']};
const hs80=habitStats80(v80,now80);
assert(hs80.doneToday===2 && hs80.todayPct===25 && hs80.rows.find(r=>r.id==='plan').streak===3 && hs80.bestStreak===3, 'V80 habit streaks + today pct');
const ji80=journalInsights80(trades80);
assert(ji80.total===4 && ji80.bestTag.tag==='breakout' && ji80.worstTag.tag==='fomo' && ji80.emotions.fomo===1 && ji80.emotions.plan>=1, 'V80 journal insights tags + emotions');
assert(ji80.noteCoveragePct===75 && ji80.insights.length>=2, 'V80 journal coverage + insights');
const at80=performanceAttribution80(trades80);
assert(at80.closed===3 && at80.totalPnl===50 && at80.best.key==='BTCUSDT' && at80.worst.key==='ETHUSDT', 'V80 attribution by coin');
assert(at80.bySource.find(r=>r.key==='robot').pnl===10 && at80.bySource.find(r=>r.key==='manual').pnl===40 && at80.concentrationPct>0, 'V80 attribution by source + concentration');
const bench80=benchmarkVsBtc80({equity:[{t:1,v:10000},{t:2,v:11000},{t:3,v:10450}],currentValue:11000,startValue:10000,btcStartPrice:50000,btcNowPrice:60000,btcSeries:[50000,55000,60000]});
assert(bench80.portfolioReturnPct===10 && bench80.btcReturnPct===20 && bench80.alphaPct===-10 && bench80.btcHypothetical===12000, 'V80 benchmark alpha vs BTC buy-hold');
assert(bench80.maxDrawdownPct===5 && bench80.series.length===3 && bench80.series[2].btc===120, 'V80 benchmark drawdown + indexed series');
assert(benchmarkVsBtc80({equity:[],currentValue:10000}).btcReturnPct===null, 'V80 benchmark unset start safe');
const exp80=exportAllData80({cash:9000,trades:trades80,equity:[{t:1,v:10000}],qex:{points:120},nfts:{ownedIds:[1,2]},apiKey:'should-not-leak',nested:{token:'nope',keep:1}},{username:'mohamed'},v80,now80);
assert(exp80.version==='V100' && exp80.paperOnly===true && exp80.summary.trades===4 && exp80.summary.realizedPnl===50 && exp80.summary.nftsOwned===2, 'V80 export all model summary');
assert(!JSON.stringify(exp80).includes('should-not-leak') && !JSON.stringify(exp80).includes('nope') && exp80.portfolio.nested.keep===1, 'V80 export strips secrets');
const csv80=exportAllCsv80(exp80);
assert(csv80.startsWith('section,key,value') && csv80.includes('summary,realizedPnl,50') && csv80.includes('trade,b,'), 'V80 export all CSV');
const san80=sanitizeV80({customHabits:[{id:'No Trades!!',label:'No trades late'},{id:'plan',label:'dupe'}],checks:{'2026-12-19':['plan','fake','notrades'],'bad-date':['plan']},reviews:[{date:'2026-12-19',grade:'Z',score:500,pnl:10,trades:2,focus:'x'},{date:'nope',grade:'A'}],benchmark:{btcStartPrice:-5,startValue:0},goal:'x'.repeat(200),exportCount:-3});
assert(san80.customHabits.length===1 && san80.checks['2026-12-19'].length===2 && !san80.checks['bad-date'], 'V80 sanitize habits/checks');
assert(san80.reviews.length===1 && san80.reviews[0].grade==='C' && san80.reviews[0].score===100 && san80.benchmark.btcStartPrice===0 && san80.goal.length===120 && san80.exportCount===0, 'V80 sanitize reviews/benchmark/goal clamps');
assert(sanitizeV80('nope').reviews.length===0 && shortcutMap()['Alt+O']==='coach', 'V80 safe defaults + shortcut');
assert(commandCatalog([{id:'coach',label:'AI Coach'}],[]).some(c=>c.id==='action:coach'), 'V80 command catalog coach action');

assert(defaultV81().bottomNav===true && sanitizeV81('nope').faqOpen.length===0, 'V81 defaults + safe sanitize');
assert(sanitizeV81({largeText:true,bottomNav:false,faqOpen:['offline','fake','offline'],offlineEvents:99999}).faqOpen.join()==='offline' && sanitizeV81({offlineEvents:99999}).offlineEvents===10000, 'V81 sanitize faq whitelist + clamps');
assert(offlineState81(true,0,1000).canSave===true && offlineState81(false,1000,61000).offlineForSec===60 && offlineState81(false,1000,61000).banner===true, 'V81 offline state');
assert(bottomNavItems81('trade').length===5 && bottomNavItems81('trade').find(i=>i.view==='trade').active && !bottomNavItems81('trade')[0].active, 'V81 bottom nav items/active');
assert(lazyPlan81('coach',[]).run.join()==='v80' && lazyPlan81('coach',[]).skipped.includes('v73') && lazyPlan81('help',['v81']).firstTime.length===0, 'V81 lazy view plan');
assert(faqItems81().length===14 && faqSearch81('offline','all').some(f=>f.id==='offline') && faqSearch81('','sim').every(f=>f.cat==='sim') && faqSearch81('zzzz','all').length===0, 'V81 FAQ search/category');
assert(a11yClasses81({largeText:true,reduceMotion:true,highContrast:true,bottomNav:false}).length===4 && a11yClasses81({}).length===0, 'V81 a11y classes');
assert(shortcutMap()['Alt+H']==='help', 'V81 shortcut help');
assert(commandCatalog([{id:'help',label:'Help Center'}],[]).some(c=>c.id==='action:help'), 'V81 command catalog help action');

// ---- V82: advanced indicators + overlay selector ----
const mk82=(n,fn)=>Array.from({length:n},(_,i)=>{const c=fn(i);return{t:i*3600000,o:c,h:c*1.01,l:c*0.99,c,v:100+i}});
const up82=mk82(120,i=>100+i);
const ic82=ichimoku82(up82);
assert(ic82.tenkan.length===120 && ic82.latest.cloudTop!==null && ic82.latest.signal==='bullish' && ic82.latest.price>ic82.latest.cloudTop, 'V82 Ichimoku uptrend price above cloud');
assert(ic82.senkouA[25]===null && ic82.senkouA[60]!==null && ic82.chikou[119]===null && ic82.chikou[90]===up82[116].c, 'V82 Ichimoku displacement (cloud +26, chikou -26)');
const down82=mk82(120,i=>220-i);
assert(ichimoku82(down82).latest.signal==='bearish', 'V82 Ichimoku downtrend price below cloud');
assert(ichimoku82(up82.slice(0,30)).latest.cloudTop===null, 'V82 Ichimoku short data cloud null safe');
const flat82=mk82(60,()=>100);
const vw82=vwap82(flat82);
assert(Math.abs(vw82[59]-100)<1e-9 && vwap82(up82)[119]>100 && vwap82(up82)[119]<up82[119].c, 'V82 VWAP flat=price, uptrend below last price');
assert(vwap82([{o:10,h:12,l:9,c:11,v:0},{o:11,h:13,l:10,c:12,v:0}])[1]===35/3, 'V82 VWAP zero-volume falls back to typical price');
const stUp82=supertrend82(up82),stDown82=supertrend82(down82);
assert(stUp82.latest.signal==='bullish' && stUp82.latest.value<up82[119].c, 'V82 Supertrend uptrend line below price');
assert(stDown82.latest.signal==='bearish' && stDown82.latest.value>down82[119].c, 'V82 Supertrend downtrend line above price');
assert(supertrend82(flat82.slice(0,5)).latest.value===null, 'V82 Supertrend short data safe');
const ps82=parabolicSar82(up82);
assert(ps82.latest.signal==='bullish' && ps82.latest.value<up82[119].c && parabolicSar82(down82).latest.signal==='bearish', 'V82 Parabolic SAR trend dots');
assert(parabolicSar82([]).latest.value===null && parabolicSar82(flat82.slice(0,1)).latest.signal==='neutral', 'V82 Parabolic SAR empty safe');
const so82=stochastic82(up82);
assert(so82.latest.k>80 && so82.latest.signal==='bearish' && so82.latest.d!==null, 'V82 Stochastic overbought at highs');
assert(stochastic82(down82).latest.k<20 && stochastic82(down82).latest.signal==='bullish', 'V82 Stochastic oversold at lows');
assert(stochastic82(flat82).latest.k===50, 'V82 Stochastic flat range = 50');
const cc82=cci82(up82);
assert(cc82.latest.value>100 && cc82.latest.signal==='bearish' && cci82(flat82).latest.value===0, 'V82 CCI extreme + flat zero');
const wr82=williamsR82(up82);
assert(wr82.latest.value>-20 && wr82.latest.signal==='bearish' && williamsR82(down82).latest.value<-80, 'V82 Williams %R overbought/oversold');
assert(williamsR82(flat82).latest.value===-50, 'V82 Williams %R flat = -50');
const ob82=obv82(up82);
assert(ob82.latest.value>0 && ob82.latest.signal==='bullish' && obv82(down82).latest.signal==='bearish', 'V82 OBV accumulation/distribution');
assert(obv82(flat82).latest.value===0 && obv82(flat82).latest.signal==='neutral', 'V82 OBV flat neutral');
const bb82=bollingerSeries82(up82);
assert(bb82.upper[119]>bb82.mid[119] && bb82.lower[119]<bb82.mid[119] && bb82.upper[10]===null, 'V82 Bollinger series bands');
const adv82=advancedIndicators82(up82);
assert(adv82.rows.length===8 && adv82.bullish+adv82.bearish+adv82.neutral===8 && adv82.paperOnly===true, 'V82 advanced summary 8 rows + counts');
assert(adv82.rows.map(r=>r.id).join()==='ichimoku,vwap,supertrend,sar,stochastic,cci,williams,obv', 'V82 advanced row ids');
assert(advancedIndicators82([]).rows.length===8 && advancedIndicators82([]).price===null, 'V82 advanced empty safe');
assert(overlayDefs82().filter(x=>x.kind==='overlay').length===6 && overlayDefs82().filter(x=>x.kind==='oscillator').length===4, 'V82 overlay/oscillator defs');
assert(defaultV82().overlays.join()==='ema' && defaultV82().oscillator==='stochastic', 'V82 defaults');
assert(sanitizeV82({overlays:['ichimoku','fake','ichimoku','vwap'],oscillator:'cci'}).overlays.join()==='ichimoku,vwap' && sanitizeV82({oscillator:'nope'}).oscillator==='stochastic', 'V82 sanitize whitelist/dedupe');
assert(sanitizeV82('nope').overlays.join()==='ema' && sanitizeV82({overlays:'ema'}).overlays.length===0, 'V82 sanitize safe defaults');
assert(oscillatorSeries82(up82,'stochastic').lines.length===2 && oscillatorSeries82(up82,'cci').guides.includes(100) && oscillatorSeries82(up82,'obv').label==='OBV', 'V82 oscillator series');
assert(shortcutMap()['Alt+J']==='indicators', 'V82 shortcut indicators');
assert(commandCatalog([{id:'indicators',label:'Indicators'}],[]).some(c=>c.id==='action:indicators'), 'V82 command catalog indicators action');

// ---- V83: order flow, CVD, divergence, spread history, slippage, execution quality ----
const book83={bids:[{price:99,qty:2},{price:98,qty:1}],asks:[{price:101,qty:1},{price:102,qty:1}]};
const ofi83=orderFlowImbalance83(book83,2);
assert(ofi83.bidNotional===296 && ofi83.askNotional===203 && ofi83.imbalanceNotional>0.18 && ofi83.label==='bid pressure', 'V83 order-flow imbalance notional/label');
assert(ofi83.bestBid===99 && ofi83.bestAsk===101 && ofi83.mid===100 && ofi83.spreadBps===200, 'V83 best bid/ask/mid/spread bps');
assert(orderFlowImbalance83({bids:[],asks:[]},10).label==='waiting for book', 'V83 imbalance empty book safe');
const trades83=[
 {symbol:'BTCUSDT',price:100,qty:1,time:1000,side:'BUY'},
 {symbol:'BTCUSDT',price:99,qty:0.5,time:2000,side:'SELL'},
 {symbol:'BTCUSDT',price:98,qty:2,time:3000,side:'BUY'},
 {symbol:'BTCUSDT',price:97,qty:1,time:4000,side:'BUY'},
 {symbol:'BTCUSDT',price:96,qty:0.25,time:5000,side:'SELL'},
];
const delta83=tradeDelta83(trades83,60);
assert(delta83.count===5 && delta83.buyCount===3 && delta83.sellCount===2 && delta83.deltaNotional===319.5, 'V83 trade delta counts/notional');
assert(delta83.cvdNotional===319.5 && delta83.series.length===5 && delta83.series[4].cvdNotional===319.5 && delta83.priceChangePct===-4, 'V83 CVD series + price change');
assert(tradeDelta83([],60).cvdNotional===0 && tradeDelta83(trades83,2).count===2, 'V83 delta empty/window safe');
const div83=deltaDivergence83([{c:100},{c:98},{c:96}],trades83,60);
assert(div83.type==='bullish-divergence' && div83.bias==='bullish' && div83.strength>50, 'V83 bullish delta divergence');
const bearTrades83=trades83.map((t,i)=>({...t,price:100+i,side:t.side==='BUY'?'SELL':'BUY'}));
assert(deltaDivergence83([{c:100},{c:102},{c:104}],bearTrades83,60).type==='bearish-divergence', 'V83 bearish delta divergence');
const snap83=spreadSnapshot83(book83,'BTCUSDT',10000);
assert(snap83.bid===99 && snap83.ask===101 && snap83.spreadBps===200, 'V83 spread snapshot');
let hist83=appendSpreadHistory83([],snap83,240);
hist83=appendSpreadHistory83(hist83,{...snap83,ts:15000,spreadBps:100},240);
hist83=appendSpreadHistory83(hist83,{...snap83,ts:15000,spreadBps:120},240);
assert(hist83.length===2 && hist83[1].spreadBps===120, 'V83 spread history dedupe same timestamp');
const spreadStats83=spreadHistoryStats83(hist83,'BTCUSDT');
assert(spreadStats83.count===2 && spreadStats83.latestBps===120 && spreadStats83.avgBps===160 && spreadStats83.medianBps===160, 'V83 spread history stats');
assert(spreadHistoryStats83([],'BTCUSDT').count===0 && spreadHistoryStats83(hist83,'ETHUSDT').count===0, 'V83 spread history empty/symbol filter');
const slipBuy83=estimateSlippage83(book83,'BUY',150,10);
assert(slipBuy83.filledNotional===150 && slipBuy83.fillPct===100 && slipBuy83.levelsUsed===2 && slipBuy83.vwap>101 && slipBuy83.slippageBps>100, 'V83 buy slippage walks asks');
const slipSell83=estimateSlippage83(book83,'SELL',150,10);
assert(slipSell83.filledNotional===150 && slipSell83.vwap===99 && slipSell83.slippageBps===100 && slipSell83.totalCostBps===slipSell83.slippageBps+10, 'V83 sell slippage walks bids + fee');
const slipThin83=estimateSlippage83(book83,'BUY',10000,10);
assert(slipThin83.fillPct<100 && slipThin83.unfilledUsd>9000 && slipThin83.label==='book too thin for full order', 'V83 slippage thin book partial fill');
assert(estimateSlippage83({bids:[],asks:[]},'BUY',100,10).vwap===null, 'V83 slippage empty book safe');
const exec83=executionSnapshot83({id:'exec-t1',tradeId:'t1',ts:20000,symbol:'BTCUSDT',side:'BUY',source:'manual',notional:150,arrivalPrice:100,fillPrice:101,depth:book83,feeBps:10});
assert(exec83.arrivalMid===100 && exec83.spreadBps===200 && exec83.shortfallBps===100 && exec83.totalCostBps===110 && exec83.estimatedSlippageBps>100, 'V83 execution snapshot shortfall/spread/estimate');
const execSell83=executionSnapshot83({id:'exec-t2',tradeId:'t2',ts:21000,symbol:'BTCUSDT',side:'SELL',source:'robot',notional:99,arrivalPrice:100,fillPrice:99,depth:book83,feeBps:10});
const quality83=executionQuality83([exec83,execSell83],[{id:'t1'},{id:'old'}]);
assert(quality83.count===2 && quality83.tradesWithoutSnapshot===1 && quality83.bySide.BUY.count===1 && quality83.bySource.robot.count===1, 'V83 execution quality count/breakdowns/legacy exclusion');
assert(quality83.avgTotalCostBps===110 && quality83.grade==='E' && quality83.totalEstimatedCostUsd>2.7, 'V83 execution quality grade/cost');
assert(executionQuality83([],[]).grade==='—' && executionReportCsv83([exec83]).includes('shortfall_bps') && executionReportCsv83([exec83]).includes('BTCUSDT'), 'V83 execution quality empty + CSV');
assert(defaultV83().depthLevels===10 && defaultV83().feeBps===10, 'V83 defaults');
const san83=sanitizeV83({depthLevels:99,tradeWindow:1,orderUsd:5,side:'SELL',feeBps:9999,spreadHistory:hist83,executions:[exec83,{symbol:'FAKEUSDT'}]});
assert(san83.depthLevels===20 && san83.tradeWindow===5 && san83.orderUsd===10 && san83.side==='SELL' && san83.feeBps===1000 && san83.spreadHistory.length===2 && san83.executions.length===1, 'V83 sanitize clamps + invalid symbol dropped');
assert(sanitizeV83('nope').executions.length===0 && shortcutMap()['Alt+L']==='flow', 'V83 safe defaults + shortcut');
assert(commandCatalog([{id:'flow',label:'Order Flow'}],[]).some(c=>c.id==='action:flow'), 'V83 command catalog flow action');
assert(lazyPlan81('flow',[]).run.join()==='v83', 'V83 lazy flow plan');


// ---- V84: SMC, Wyckoff, auction, pairs stat-arb, mean-reversion + breakout scanners ----
const mk84=(o,h,l,c,v=1000,t=0)=>({t,o,h,l,c,v});
const up84=Array.from({length:80},(_,i)=>mk84(100+i-0.4,100+i+0.6,100+i-0.9,100+i,1000+i*10,i));
const swings84=swingPoints84(up84,2);
assert(Array.isArray(swings84), 'V84 swing points returns array');
const structUp84=marketStructure84(up84,2);
assert(structUp84.price===179 && ['bullish','range'].includes(structUp84.trend), 'V84 market structure uptrend price/trend');
// Crafted HH/HL structure then BOS
const zig84=[];
[100,104,102,108,105,112,109,116].forEach((c,i)=>zig84.push(mk84(c,c+1,c-1,c,1000,i)));
const struct84=marketStructure84(zig84,1);
assert(struct84.swingCount>0 && struct84.lastHigh && struct84.lastLow, 'V84 structure finds swing high/low');
// Order block: flat, bearish candle, displacement impulse up
const obCandles84=Array.from({length:30},(_,i)=>mk84(100,100.5,99.5,100,1000,i));
obCandles84.push(mk84(102,102,99,100,1000,30));
obCandles84.push(mk84(100,110,100,110,3000,31));
for(let i=0;i<5;i++)obCandles84.push(mk84(110,111,109,110,1000,32+i));
const obs84=orderBlocks84(obCandles84,100);
assert(obs84.length>=1 && obs84[0].type==='bullish' && obs84[0].top===102 && obs84[0].bottom===99, 'V84 bullish order block zone from displacement');
assert(obs84[0].mitigated===false && obs84[0].strength>1.5, 'V84 order block fresh + impulse strength');
const obMit84=orderBlocks84([...obCandles84,mk84(110,110,101,105,1000,99)],100);
assert(obMit84[0].mitigated===true, 'V84 order block mitigated when price returns into zone');
// Fair value gap
const fvgCandles84=[mk84(99,100,98,99,1000,0),mk84(99,106,99,105,1000,1),mk84(105,107,105,106,1000,2),mk84(106,107,105.5,106,1000,3)];
const fvgs84=fairValueGaps84(fvgCandles84,100);
assert(fvgs84.length===1 && fvgs84[0].type==='bullish' && fvgs84[0].bottom===100 && fvgs84[0].top===105 && fvgs84[0].filled===false, 'V84 bullish FVG zone open');
const fvgFilled84=fairValueGaps84([...fvgCandles84,mk84(106,106,99,100,1000,4)],100);
assert(fvgFilled84[0].filled===true && fvgFilled84[0].fillPct===100, 'V84 FVG filled when price crosses far edge');
// Liquidity pools: equal highs at 110 twice
const liq84=[];
[100,105,110,105,100,105,110,105,100,104].forEach((c,i)=>liq84.push(mk84(c,c===110?110:c+0.5,c-0.5,c,1000,i)));
const pools84=liquidityPools84(liq84,1,0.1);
assert(pools84.some(p=>p.side==='buy-side'&&p.level===110&&p.touches>=2), 'V84 equal-highs buy-side liquidity pool');
const swept84=liquidityPools84([...liq84,mk84(104,111,103,104,1000,99)],1,0.1);
assert(swept84.some(p=>p.side==='buy-side'&&p.swept===true), 'V84 liquidity sweep wick-through close-back');
const pd84=premiumDiscount84(up84,80);
assert(pd84.zone==='premium' && pd84.positionPct>90 && pd84.equilibrium<pd84.price, 'V84 premium zone at range top');
const pdLow84=premiumDiscount84([...up84,mk84(179,180,100,101,1000,99)],81);
assert(pdLow84.zone==='discount', 'V84 discount zone at range bottom');
const smc84=smcSummary84(obCandles84,{lookback:100,swingStrength:2});
assert(smc84.orderBlocks.length>=1 && smc84.score>=-100 && smc84.score<=100 && ['bullish','bearish','neutral'].includes(smc84.bias), 'V84 SMC summary score/bias');
// Wyckoff markup + accumulation spring
const wyUp84=wyckoffPhase84(up84,80);
assert(wyUp84.phase.includes('markup') && wyUp84.slopePct>8, 'V84 Wyckoff markup phase');
const range84=Array.from({length:60},(_,i)=>{const c=100+Math.sin(i/4)*4;return mk84(c,c+1,c-1,c,1000-i*5,i)});
range84.push(mk84(100,101,90,100,2000,99));
const wyAcc84=wyckoffPhase84(range84,61);
assert(wyAcc84.springs>=1 && wyAcc84.events.some(e=>e.includes('spring')), 'V84 Wyckoff spring detection');
assert(wyckoffPhase84(up84.slice(0,5),60).phase==='insufficient data', 'V84 Wyckoff short data safe');
// Auction profile
const auction84=auctionProfile84(up84,24,6);
assert(auction84.poc!==null && auction84.vah>auction84.val && auction84.valueAreaPct>=65, 'V84 auction POC/value area');
assert(auction84.ibHigh>auction84.ibLow && auction84.profile.length===24 && auction84.profile.some(b=>b.isPoc), 'V84 auction initial balance + profile bins');
assert(typeof auction84.dayType==='string' && auction84.dayType.length>3, 'V84 auction day type classified');
assert(auctionProfile84(up84.slice(0,3),24,6).poc===null, 'V84 auction short data safe');
// Pairs: B random-walk-ish sine, A = 2*B with mean-reverting spread wiggle
const pairB84=Array.from({length:160},(_,i)=>{const c=50*Math.exp(0.05*Math.sin(i/9)+i*0.0005);return mk84(c,c*1.001,c*0.999,c,1000,i)});
const pairA84=pairB84.map((x,i)=>{const c=2*x.c*Math.exp(0.08*Math.sin(i/5));return mk84(c,c*1.001,c*0.999,c,1000,i)});
const pstats84=pairsStats84(pairA84,pairB84);
assert(pstats84.beta>0.5 && pstats84.beta<1.6 && pstats84.zScore!==null && Math.abs(pstats84.zScore)<6, 'V84 pairs OLS beta + z-score');
assert(pstats84.returnCorrelation>0.3 && typeof pstats84.signal==='string', 'V84 pairs return correlation + signal');
assert(pairsStats84(pairA84.slice(0,5),pairB84.slice(0,5)).zScore===null, 'V84 pairs short data safe');
const pscan84=pairsScanner84({BTCUSDT:pairA84,ETHUSDT:pairB84,SOLUSDT:up84},['BTCUSDT','ETHUSDT','SOLUSDT']);
assert(pscan84.length===3 && pscan84[0].score>=pscan84[2].score, 'V84 pairs scanner ranks all pairs');
const psim84=pairsSim84(pairA84,pairB84,{budget:1000,zEntry:1.2,zExit:0.3,zStop:4,feeBps:10});
assert(psim84.closedTrades>=1 && Number.isFinite(psim84.totalPnl) && psim84.equity.length>50, 'V84 pairs sim trades mean-reverting spread');
assert(psim84.maxDrawdownPct>=0 && (psim84.winRate===null||(psim84.winRate>=0&&psim84.winRate<=100)), 'V84 pairs sim drawdown/win-rate sane');
assert(pairsSim84(pairA84.slice(0,10),pairB84.slice(0,10),{}).closedTrades===0, 'V84 pairs sim short data safe');
// Mean-reversion scanner: sharp drop = oversold
const drop84=Array.from({length:40},(_,i)=>mk84(100,101,99,100,1000,i));
drop84.push(mk84(100,100,88,89,3000,99));
const mr84=meanReversionScan84({BTCUSDT:drop84,ETHUSDT:up84},['BTCUSDT','ETHUSDT'],{mrZ:1.5});
const mrBtc84=mr84.find(r=>r.symbol==='BTCUSDT');
assert(mrBtc84.zScore<-1.5 && mrBtc84.signal.includes('oversold') && mrBtc84.score>0, 'V84 mean-reversion oversold detection');
assert(meanReversionScan84({},['BTCUSDT'],{})[0].signal==='insufficient data', 'V84 mean-reversion empty safe');
// Breakout scanner: flat then close above Donchian high on volume
const boCandles84=Array.from({length:40},(_,i)=>mk84(100,101,99,100,1000,i));
boCandles84.push(mk84(100,106,100,105,4000,99));
const bo84=breakoutScan84({BTCUSDT:boCandles84,ETHUSDT:up84},['BTCUSDT','ETHUSDT'],{lookback:20});
const boBtc84=bo84.find(r=>r.symbol==='BTCUSDT');
assert(boBtc84.signal==='bullish breakout' && boBtc84.volumeRatio>2 && boBtc84.quality>=60, 'V84 breakout detection + quality');
const falseBo84=[...Array.from({length:40},(_,i)=>mk84(100,101,99,100,1000,i)),mk84(100,108,99,100,4000,99)];
assert(breakoutScan84({BTCUSDT:falseBo84},['BTCUSDT'],{lookback:20})[0].falseBreakout===true, 'V84 false breakout flagged');
assert(breakoutScan84({},['BTCUSDT'],{})[0].signal==='insufficient data', 'V84 breakout empty safe');
// Defaults / sanitize / wiring
assert(defaultV84().pairA==='BTCUSDT' && defaultV84().zEntry===2, 'V84 defaults');
const san84=sanitizeV84({lookback:9999,swingStrength:99,pairA:'ETHUSDT',pairB:'ETHUSDT',zEntry:99,pairBudget:5,mrZ:0,breakoutLookback:999,
 pairsLog:[{ts:1,pairA:'BTCUSDT',pairB:'ETHUSDT',trades:3,pnl:12.5,winRate:66.7,budget:1000},{ts:2,pairA:'FAKE',pairB:'ETHUSDT'}]});
assert(san84.lookback===500 && san84.swingStrength===5 && san84.pairA==='ETHUSDT' && san84.pairB!=='ETHUSDT' && san84.zEntry===5 && san84.pairBudget===10 && san84.mrZ===0.5 && san84.breakoutLookback===100, 'V84 sanitize clamps + distinct pair');
assert(san84.pairsLog.length===1 && san84.pairsLog[0].pnl===12.5, 'V84 sanitize pairs log invalid dropped');
assert(sanitizeV84('nope').pairsLog.length===0 && shortcutMap()['Alt+U']==='structure', 'V84 safe defaults + shortcut');
assert(commandCatalog([{id:'structure',label:'Market Structure'}],[]).some(c=>c.id==='action:structure'), 'V84 command catalog structure action');
assert(lazyPlan81('structure',[]).run.join()==='v84', 'V84 lazy structure plan');



// ---- V85: Greeks dashboard, volatility smile, IV, straddle/strangle, iron condor, delta hedging ----
const atmCall85=bsGreeks85({spot:100,strike:100,days:30,volPct:60,ratePct:2,type:'call'});
const atmPut85=bsGreeks85({spot:100,strike:100,days:30,volPct:60,ratePct:2,type:'put'});
assert(atmCall85.premium>6 && atmCall85.premium<7.5 && atmCall85.delta>0.5 && atmCall85.delta<0.56, 'V85 ATM call premium/delta sane');
assert(Math.abs((atmCall85.premium-atmPut85.premium)-(100-100*Math.exp(-0.02*30/365)))<0.01, 'V85 put-call parity');
assert(Math.abs(atmCall85.delta-atmPut85.delta-1)<0.001 && atmCall85.gamma>0 && atmCall85.theta<0 && atmCall85.vega>0 && atmCall85.rho>0 && atmPut85.rho<0, 'V85 Greeks signs + delta parity');
const itm85=bsGreeks85({spot:120,strike:100,days:30,volPct:60,type:'call'});
const otm85=bsGreeks85({spot:80,strike:100,days:30,volPct:60,type:'call'});
assert(itm85.delta>atmCall85.delta && atmCall85.delta>otm85.delta && itm85.premium>20, 'V85 delta rises with moneyness');
assert(bsGreeks85({spot:110,strike:100,days:0,type:'call'}).premium===10 && bsGreeks85({spot:0,strike:100,days:30})===null, 'V85 expiry intrinsic + invalid guard');
// Smile: downside IV richer than upside with positive skew
assert(smileIv85(100,90,60,0.35,1.2)>60 && smileIv85(100,110,60,0.35,1.2)<smileIv85(100,90,60,0.35,1.2), 'V85 smile skew downside richer');
assert(smileIv85(100,100,60,0.35,1.2)===60 && smileIv85(0,100,60)===null, 'V85 smile ATM = base IV');
const smile85=volatilitySmile85({spot:100,days:30,baseIvPct:60,skew:0.35,curvature:1.2});
assert(smile85.points.length===9 && smile85.atmIv===60 && smile85.skew10>0 && smile85.maxIv>=smile85.minIv, 'V85 volatility smile points/skew metric');
const chain85=greeksChain85({spot:100,days:30,baseIvPct:60,skew:0.35,curvature:1.2});
assert(chain85.rows.length===7 && chain85.atm.offsetPct===0 && chain85.rows[0].ivPct>chain85.rows[6].ivPct, 'V85 Greeks chain rows + smile IVs');
assert(chain85.rows.every(r=>r.call.gamma>0 && r.put.delta<0 && r.call.theta<0), 'V85 chain Greeks sane');
// IV calculator round-trip
const iv85=impliedVol85({spot:100,strike:100,days:30,ratePct:2,type:'call',marketPrice:atmCall85.premium});
assert(iv85.ok && Math.abs(iv85.ivPct-60)<0.5 && Math.abs(iv85.error)<0.01, 'V85 IV round-trip recovers 60%');
const ivPut85=impliedVol85({spot:100,strike:110,days:45,ratePct:2,type:'put',marketPrice:bsGreeks85({spot:100,strike:110,days:45,volPct:85,ratePct:2,type:'put'}).premium});
assert(ivPut85.ok && Math.abs(ivPut85.ivPct-85)<0.5, 'V85 IV put round-trip recovers 85%');
assert(!impliedVol85({spot:100,strike:100,days:30,type:'call',marketPrice:0.01}).ok, 'V85 IV below intrinsic rejected');
assert(!impliedVol85({spot:100,strike:100,days:30,type:'call',marketPrice:150}).ok, 'V85 IV above bound rejected');
// Straddle / strangle
const strad85=straddle85({spot:100,strike:100,days:30,volPct:60,contracts:1,side:'long'});
assert(strad85.netDebit>0 && strad85.maxLoss===Math.round(strad85.netDebit*1e6)/1e6 && strad85.maxProfitUnlimited && strad85.breakevens.length===2, 'V85 long straddle debit/max loss/breakevens');
assert(Math.abs(strad85.breakevens[0]-(100-strad85.netDebit))<0.05 && Math.abs(strad85.breakevens[1]-(100+strad85.netDebit))<0.05, 'V85 straddle breakevens = strike ± debit');
assert(Math.abs(strad85.netGreeks.delta)<0.1 && strad85.netGreeks.theta<0 && strad85.netGreeks.vega>0, 'V85 long straddle net Greeks');
const shortStrad85=straddle85({spot:100,strike:100,days:30,volPct:60,side:'short'});
assert(shortStrad85.netCredit>0 && shortStrad85.maxLossUnlimited && shortStrad85.maxProfit>0, 'V85 short straddle credit/unlimited loss');
const strang85=strangle85({spot:100,days:30,volPct:60,widthPct:10,side:'long'});
assert(strang85.putStrike===90 && strang85.callStrike===110 && strang85.netDebit<strad85.netDebit && strang85.breakevens[0]<90 && strang85.breakevens[1]>110, 'V85 long strangle cheaper + wider breakevens');
assert(strangle85({spot:100,putStrike:110,callStrike:90,days:30})===null, 'V85 strangle invalid strikes rejected');
// Iron condor
const condor85=ironCondor85({spot:100,days:30,volPct:60,widthPct:10,wingPct:10,contracts:1});
assert(condor85.strikes.longPut===80 && condor85.strikes.shortPut===90 && condor85.strikes.shortCall===110 && condor85.strikes.longCall===120, 'V85 condor strikes');
assert(condor85.netCredit>0 && Math.abs(condor85.maxProfit-condor85.netCredit)<0.01, 'V85 condor max profit = credit');
assert(Math.abs(condor85.maxLoss-(10-condor85.netCredit))<0.05 && !condor85.maxLossUnlimited, 'V85 condor max loss = wing - credit');
assert(condor85.breakevens.length===2 && condor85.breakevens[0]<90 && condor85.breakevens[1]>110, 'V85 condor breakevens outside short strikes');
assert(ironCondor85({spot:100,longPut:95,shortPut:90,shortCall:110,longCall:120,days:30})===null, 'V85 condor invalid strike order rejected');
assert(payoffCurve85(condor85.legs,100,41,50).length===41 && legPayoff85({type:'call',side:'long',strike:100,premium:5,contracts:2},120)===30, 'V85 payoff curve + leg payoff');
// Delta hedging
const hedge85=deltaHedge85({delta:0.55,contracts:2,spot:100,currentHedgeUnits:0,feeBps:10});
assert(hedge85.targetHedgeUnits===-1.1 && hedge85.action==='sell underlying' && hedge85.netDeltaAfter===0 && hedge85.fee>0, 'V85 delta hedge target/trade/fee');
const hedgeSim85=deltaHedgeSim85({spot:100,strike:100,days:30,volPct:60,contracts:1,steps:10,movePct:2,feeBps:10});
assert(hedgeSim85.rows.length===11 && hedgeSim85.hedgeTrades>=5 && Number.isFinite(hedgeSim85.totalPnl), 'V85 delta hedge sim rows/trades');
assert(hedgeSim85.rows.slice(0,-1).every(r=>Math.abs(r.netDelta)<0.001), 'V85 hedge sim net delta ~0 after each rebalance');
assert(Math.abs(hedgeSim85.totalPnl-hedgeSim85.unhedgedPnl-hedgeSim85.hedgeContribution)<0.01 && hedgeSim85.totalFees>0, 'V85 hedge sim P/L decomposition + fees');
const flatHedge85=deltaHedgeSim85({spot:100,strike:100,days:30,volPct:60,contracts:1,pricePath:[100,100,100,100],feeBps:0});
assert(flatHedge85.totalPnl<0 && flatHedge85.unhedgedPnl<0, 'V85 flat path long call loses theta hedged or not');
// Defaults / sanitize / wiring
assert(defaultV85().volPct===60 && defaultV85().straddleSide==='long', 'V85 defaults');
const san85=sanitizeV85({symbol:'ETHUSDT',days:9999,volPct:999,skew:99,contracts:0,ivType:'put',straddleSide:'short',hedgeSteps:999,
 log:[{ts:1,symbol:'BTCUSDT',strategy:'iron condor',netDebit:-2,maxLoss:8,maxProfit:2,breakevenLow:88,breakevenHigh:112},{ts:2,symbol:'FAKE',strategy:'iron condor'},{ts:3,symbol:'BTCUSDT',strategy:'naked'}]});
assert(san85.symbol==='ETHUSDT' && san85.days===365 && san85.volPct===300 && san85.skew===2 && san85.contracts===0.0001 && san85.ivType==='put' && san85.hedgeSteps===50, 'V85 sanitize clamps');
assert(san85.log.length===1 && san85.log[0].strategy==='iron condor' && san85.log[0].maxLoss===8, 'V85 sanitize log invalid dropped');
assert(sanitizeV85('nope').log.length===0 && shortcutMap()['Alt+X']==='options', 'V85 safe defaults + shortcut');
assert(commandCatalog([{id:'options',label:'Options Greeks'}],[]).some(c=>c.id==='action:options'), 'V85 command catalog options action');
assert(lazyPlan81('options',[]).run.join()==='v85', 'V85 lazy options plan');



// ---- V86: portfolio VaR/CVaR, stress, factors, frontier, Black-Litterman, risk parity ----
assert(Math.abs(normInv86(0.95)-1.6449)<0.001 && Math.abs(normInv86(0.99)-2.3263)<0.001 && Math.abs(normInv86(0.5))<0.001, 'V86 inverse normal quantiles');
assert(quantile86([1,2,3,4,5],0.5)===3 && quantile86([1,2,3,4,5],0.9)===4.6, 'V86 quantile interpolation');
const rets86=[...Array(90).fill(0.01),...Array(5).fill(-0.02),...Array(5).fill(-0.10)];
const vc86=varCvar86(rets86,{confidence:0.95,value:10000,horizon:1});
assert(Math.abs(vc86.historicalVar.pct-2.4)<0.01 && Math.abs(vc86.historicalVar.usd-240)<1, 'V86 historical VaR 95%');
assert(Math.abs(vc86.historicalCvar.pct-10)<0.01 && vc86.historicalCvar.pct>vc86.historicalVar.pct && vc86.tailObservations===5, 'V86 historical CVaR beyond VaR');
assert(vc86.parametricVar.pct>0 && vc86.parametricCvar.pct>vc86.parametricVar.pct, 'V86 parametric VaR/CVaR ordering');
const vc99=varCvar86(rets86,{confidence:0.99,value:10000});
assert(vc99.historicalVar.pct>=vc86.historicalVar.pct, 'V86 VaR increases with confidence');
assert(varCvar86([0.01,0.02],{})===null, 'V86 VaR short data safe');
// Returns matrix + covariance
const mk86=(base,drift,phase)=>Array.from({length:80},(_,i)=>({c:base*Math.exp(drift*i+0.02*Math.sin(i/5+phase)),v:1000}));
const rm86=returnsMatrix86({BTCUSDT:mk86(100,0.001,0),ETHUSDT:mk86(50,0.0012,1),SOLUSDT:mk86(20,0.0005,2)},['BTCUSDT','ETHUSDT','SOLUSDT'],60);
assert(rm86.symbols.length===3 && rm86.observations===60 && rm86.matrix.length===60 && rm86.matrix[0].length===3, 'V86 returns matrix alignment');
assert(returnsMatrix86({BTCUSDT:mk86(100,0.001,0)},['BTCUSDT'],60).symbols.length===0, 'V86 returns matrix needs 2+ coins');
const cov86=covariance86([[0.01,0.02],[-0.01,-0.02],[0.01,0.02],[-0.01,-0.02]]);
assert(cov86[0][0]>0 && cov86[1][1]>cov86[0][0] && cov86[0][1]>0, 'V86 covariance signs/magnitudes');
assert(normalizeWeights86([2,1,1],0.4).every(w=>w<=0.400001) && Math.abs(normalizeWeights86([2,1,1],0.4).reduce((s,x)=>s+x,0)-1)<1e-6, 'V86 capped weight normalization');
// Portfolio risk + components
const pr86=portfolioRisk86({symbols:rm86.symbols,matrix:rm86.matrix,weights:[0.5,0.3,0.2],value:10000,confidence:0.95,periodsPerYear:365});
assert(pr86.varCvar.historicalCvar.pct>=pr86.varCvar.historicalVar.pct && pr86.stats.volatilityAnnPct>0, 'V86 portfolio risk VaR/vol');
assert(Math.abs(pr86.components.reduce((s,c)=>s+c.riskSharePct,0)-100)<0.5, 'V86 component risk shares sum to 100%');
assert(pr86.maxDrawdownPct>=0 && pr86.worstReturnPct<pr86.bestReturnPct, 'V86 portfolio drawdown/worst-best');
// Stress scenarios
const stress86=stressScenarios86({weights:{BTCUSDT:0.5,ETHUSDT:0.5},value:10000,vols:{BTCUSDT:3,ETHUSDT:4}});
const crash86=stress86.find(s=>s.id==='crypto-crash');
assert(Math.abs(crash86.pnlPct-(-34))<0.01 && crash86.pnlUsd===-3400 && crash86.valueAfter===6600 && crash86.worst.symbol==='ETHUSDT', 'V86 crypto-crash stress P/L');
assert(stress86[0].pnlPct<=stress86[stress86.length-1].pnlPct && stress86.find(s=>s.id==='melt-up').pnlPct>0, 'V86 stress sorted worst-first, melt-up positive');
assert(stressScenarios86({weights:{},value:10000}).every(s=>s.pnlPct===0), 'V86 stress empty weights safe');
// Factor analysis: A = 2x market, B = 1x market, C = 0
const m86=Array.from({length:60},(_,i)=>0.01*Math.sin(i/4)+0.002*Math.cos(i/3));
const fmat86=m86.map(m=>[2*m,m,0]);
const factor86=factorAnalysis86({symbols:['BTCUSDT','ETHUSDT','SOLUSDT'],matrix:fmat86,weights:[0.5,0.5,0],periodsPerYear:365});
assert(Math.abs(factor86.rows[0].beta-2)<0.05 && Math.abs(factor86.rows[1].beta-1)<0.05 && factor86.rows[0].r2>0.99, 'V86 factor beta/R2 recovery');
assert(Math.abs(factor86.portfolio.beta-1.5)<0.05 && factor86.altTiltPct===0, 'V86 portfolio beta + alt tilt');
// Efficient frontier: uncorrelated, mu/var tangency ~ [2/3,1/3]
const frontier86=efficientFrontier86([0.001,0.002],[[0.0004,0],[0,0.0016]],{points:8,maxWeight:1,periodsPerYear:365,riskFreePct:0});
assert(frontier86.frontier.length>=4 && frontier86.minVol.weights[0]>0.7, 'V86 frontier min-vol tilts to low-variance asset');
assert(Math.abs(frontier86.maxSharpe.weights[0]-2/3)<0.08 && frontier86.maxSharpe.sharpe>=frontier86.minVol.sharpe, 'V86 frontier max-Sharpe tangency weights');
assert(frontier86.frontier.every((p,i,a)=>i===0||p.expectedReturnAnnPct>=a[i-1].expectedReturnAnnPct-0.01), 'V86 frontier returns increasing with vol');
// Risk parity: variances 0.04 vs 0.01 -> weights 1/3, 2/3, equal risk shares
const parity86=riskParity86([[0.04,0],[0,0.01]],{});
assert(Math.abs(parity86.weights[0]-1/3)<0.01 && Math.abs(parity86.weights[1]-2/3)<0.01, 'V86 risk parity inverse-vol weights');
assert(Math.abs(parity86.riskSharesPct[0]-50)<0.5 && Math.abs(parity86.riskSharesPct[1]-50)<0.5, 'V86 risk parity equal risk contributions');
// Black-Litterman
const blCov86=[[0.0004,0.0001],[0.0001,0.0009]];
const blNone86=blackLitterman86({symbols:['BTCUSDT','ETHUSDT'],cov:blCov86,marketWeights:[0.6,0.4],views:[],periodsPerYear:365});
assert(blNone86.posteriorReturns.every((r,i)=>Math.abs(r-blNone86.equilibriumReturns[i])<1e-9), 'V86 BL no views = equilibrium returns');
assert(Math.abs(blNone86.weights[0]-0.6)<0.02, 'V86 BL no views recovers market weights');
const blBull86=blackLitterman86({symbols:['BTCUSDT','ETHUSDT'],cov:blCov86,marketWeights:[0.6,0.4],tau:0.05,periodsPerYear:365,
 views:[{symbol:'BTCUSDT',return:0.01,confidence:0.8}]});
assert(blBull86.posteriorReturns[0]>blBull86.equilibriumReturns[0] && blBull86.weights[0]>0.6, 'V86 BL bullish view raises posterior return + weight');
assert(invert86([[2,0],[0,4]])[0][0]===0.5 && invert86([[1,2],[2,4]])===null, 'V86 matrix inverse + singular guard');
// Defaults / sanitize / wiring
assert(defaultV86().confidence===95 && defaultV86().viewSymbol==='BTCUSDT', 'V86 defaults');
const san86=sanitizeV86({lookback:9999,confidence:93,horizonDays:99,tau:99,viewSymbol:'FAKE',viewReturnPct:999,viewConfidence:0,maxWeightPct:1,
 log:[{ts:1,confidence:95,varPct:2.4,cvarPct:10,value:10000,scenario:'crypto-crash',stressPnlPct:-34},{ts:2,scenario:'moon'}]});
assert(san86.lookback===500 && san86.confidence===95 && san86.horizonDays===30 && san86.tau===1 && san86.viewSymbol==='BTCUSDT' && san86.viewReturnPct===300 && san86.maxWeightPct===15, 'V86 sanitize clamps');
assert(san86.log.length===1 && san86.log[0].scenario==='crypto-crash' && san86.log[0].varPct===2.4, 'V86 sanitize log invalid dropped');
assert(sanitizeV86('nope').log.length===0 && shortcutMap()['Alt+Y']==='portfoliorisk', 'V86 safe defaults + shortcut');
assert(commandCatalog([{id:'portfoliorisk',label:'Portfolio Risk'}],[]).some(c=>c.id==='action:portfoliorisk'), 'V86 command catalog risk action');
assert(lazyPlan81('portfoliorisk',[]).run.join()==='v86', 'V86 lazy portfolio-risk plan');



// ---- V87: walk-forward visual, strategy matrix, parameter heatmap, overfitting, clustering, seasonality ----
const candles87=Array.from({length:300},(_,i)=>({t:Date.UTC(2026,11,14)+i*3600000,
 c:100*Math.exp(0.0012*i+0.035*Math.sin(i/6)+0.012*Math.sin(i/17)),v:1000+i}));
const base87={amount:100,stopLoss:2,takeProfit:4,maxPositions:1,leverage:1,requireConfirmation:true,cooldownMin:15,emergencyStop:false};
// Strategy comparison matrix
const matrix87=strategyMatrix87(candles87,base87,{feeBps:10,slippageBps:5});
assert(matrix87.ok && matrix87.rows.length===6 && matrix87.ranked[0].rank===1 && matrix87.bestId===matrix87.ranked[0].id, 'V87 strategy matrix rows + ranking');
assert(matrix87.rows.map(r=>r.id).join()=== 'current,conservative,balanced,aggressive,legacy,buyhold', 'V87 matrix variants + benchmark');
const bh87=matrix87.rows.find(r=>r.id==='buyhold');
assert(Math.abs(bh87.totalPnlPct-((candles87[299].c/candles87[50].c-1)*100))<0.01 && bh87.closedTrades===0, 'V87 buy-and-hold benchmark P/L');
assert(matrix87.correlation.length===6 && matrix87.correlation[0][0]===1 &&
 Math.abs(matrix87.correlation[0][1]-matrix87.correlation[1][0])<1e-9, 'V87 equity correlation matrix symmetric');
assert(strategyMatrix87(candles87.slice(0,30),base87,{}).ok===false, 'V87 matrix short data safe');
assert(strategyVariants87(base87).find(v=>v.id==='aggressive').settings.leverage===2, 'V87 aggressive variant leverage');
// Walk-forward visual (anchored + rolling)
const wf87=walkForwardVisual87(candles87,base87,{folds:4,mode:'anchored',feeBps:10,slippageBps:5});
assert(wf87.ok && wf87.foldCount===4 && wf87.folds.length===4, 'V87 walk-forward folds');
assert(wf87.folds.every((f,i)=>f.testStart===f.trainEnd && (i===0||f.testStart===wf87.folds[i-1].testEnd)), 'V87 walk-forward test segments contiguous, no overlap');
assert(wf87.folds[0].trainBars===100 && wf87.folds[3].trainBars>wf87.folds[0].trainBars, 'V87 anchored train expands');
assert(Math.abs(wf87.oosEquity[wf87.oosEquity.length-1].value-wf87.oosFinalValue)<0.01 &&
 Math.abs(wf87.oosPnlPct-((wf87.oosFinalValue/10000-1)*100))<0.01, 'V87 OOS equity compounding');
assert(wf87.testedCombos===36 && wf87.profitableFolds>=0 && wf87.profitableFolds<=4, 'V87 walk-forward combos + profitable folds');
const wfRoll87=walkForwardVisual87(candles87,base87,{folds:3,mode:'rolling'});
assert(wfRoll87.ok && wfRoll87.folds.every(f=>f.trainBars===100), 'V87 rolling train window fixed at 100 bars');
assert(walkForwardVisual87(candles87.slice(0,100),base87,{}).ok===false, 'V87 walk-forward short data safe');
// Parameter heatmap
const heat87=parameterHeatmap87(candles87,base87,{feeBps:10,slippageBps:5});
assert(heat87.ok && heat87.cells.length===5 && heat87.cells[0].length===5 && heat87.testedCombos===25, 'V87 parameter heatmap 5x5 grid');
assert(heat87.best.objective===Math.max(...heat87.cells.flat().map(c=>c.objective)), 'V87 heatmap best is grid maximum');
assert(heat87.stabilityScore>=0 && heat87.stabilityScore<=100 && heat87.positiveSharePct>=0 && heat87.positiveSharePct<=100, 'V87 heatmap stability bounds');
const heatSmall87=parameterHeatmap87(candles87,base87,{stopLossGrid:[1,2],takeProfitGrid:[2,4]});
assert(heatSmall87.ok && heatSmall87.testedCombos===4 && heatSmall87.neighborAvgObjective!==null, 'V87 heatmap custom grid + neighbours');
// Overfitting detector
const overBad87=overfitting87({inSamplePnlPct:40,oosPnlPct:-5,foldCount:4,profitableFolds:1,
 neighborRatio:-0.2,closedTrades:4,topTradeSharePct:80,testedCombos:200});
assert(overBad87.score>=75 && overBad87.verdict==='severe' && overBad87.flags.length>=5, 'V87 overfitting severe case');
const overGood87=overfitting87({inSamplePnlPct:10,oosPnlPct:9,foldCount:4,profitableFolds:4,
 neighborRatio:0.95,closedTrades:60,topTradeSharePct:10,testedCombos:25});
assert(overGood87.score<25 && overGood87.verdict==='low' && Math.abs(overGood87.efficiency-0.9)<1e-9, 'V87 overfitting low case + efficiency');
assert(overfitting87({}).score>0 && overfitting87({}).flags.length>0, 'V87 overfitting empty input flags');
// Trade clustering: clear winner vs loser groups
const clusterTrades87=[];
for(let i=0;i<10;i++)clusterTrades87.push({side:'SELL',pnl:40+i,amount:100,ts:Date.UTC(2026,11,14,10)+i*3600000,s:'BTCUSDT',source:'robot',leverage:1});
for(let i=0;i<10;i++)clusterTrades87.push({side:'SELL',pnl:-30-i,amount:500,ts:Date.UTC(2026,11,15,22)+i*3600000,s:'ETHUSDT',source:'manual',leverage:3});
const clusters87=tradeClusters87(clusterTrades87,2);
assert(clusters87.ok && clusters87.clusters.length===2 && clusters87.clusters[0].avgPnl>0 && clusters87.clusters[1].avgPnl<0, 'V87 trade clustering separates winners/losers');
assert(clusters87.clusters.reduce((s,c)=>s+c.count,0)===20 && clusters87.clusters[0].winRate===100, 'V87 cluster counts + win rate');
assert(tradeClusters87([{side:'SELL',pnl:5,amount:100}],3).ok===false, 'V87 clustering too few trades safe');
// Seasonality: +2% every Monday 00:00 UTC, flat otherwise, 4 weeks hourly
const seasonCandles87=[];let price87=100;
for(let i=0;i<24*28;i++){
 const t=Date.UTC(2026,11,14)+i*3600000,d=new Date(t);
 if(i>0&&d.getUTCDay()===1&&d.getUTCHours()===0)price87*=1.02;
 seasonCandles87.push({t,c:price87,v:1000});
}
const season87=seasonality87(seasonCandles87,clusterTrades87);
assert(season87.ok && season87.byHour.length===24 && season87.byWeekday.length===7 && season87.byMonth.length===12, 'V87 seasonality bucket shapes');
assert(season87.byWeekday.reduce((s,b)=>s+b.count,0)===seasonCandles87.length-1, 'V87 seasonality counts cover all returns');
assert(season87.bestWeekday.label==='Mon' && season87.bestWeekday.avgReturnPct>0, 'V87 seasonality finds Monday effect');
assert(season87.tradeByWeekday.reduce((s,b)=>s+b.count,0)===20 && season87.closedTrades===20, 'V87 trade seasonality buckets');
// Defaults / sanitize / wiring
assert(defaultV87().folds===4 && defaultV87().mode==='anchored' && defaultV87().seasonBy==='weekday', 'V87 defaults');
const san87=sanitizeV87({symbol:'ETHUSDT',folds:99,mode:'rolling',feeBps:9999,slippageBps:-5,clusterK:99,seasonBy:'hour',
 log:[{ts:1,symbol:'BTCUSDT',score:150,verdict:'high',oosPnlPct:-3,bestStopLoss:1.5,bestTakeProfit:4},
      {ts:2,symbol:'FAKE',verdict:'high'},{ts:3,symbol:'BTCUSDT',verdict:'moon'}]});
assert(san87.symbol==='ETHUSDT' && san87.folds===8 && san87.mode==='rolling' && san87.feeBps===1000 && san87.slippageBps===0 && san87.clusterK===6 && san87.seasonBy==='hour', 'V87 sanitize clamps');
assert(san87.log.length===1 && san87.log[0].score===100 && san87.log[0].verdict==='high', 'V87 sanitize log invalid dropped');
assert(sanitizeV87('nope').log.length===0 && shortcutMap()['Alt+Z']==='backtestlab', 'V87 safe defaults + shortcut');
assert(commandCatalog([{id:'backtestlab',label:'Backtest Lab'}],[]).some(c=>c.id==='action:backtestlab'), 'V87 command catalog lab action');
assert(lazyPlan81('backtestlab',[]).run.join()==='v87', 'V87 lazy backtest-lab plan');



// ---- V88: AI news summarizer, simulated earnings/macro/central-banks/inflation/yield-curve ----
const news88=[
 {title:'Bitcoin ETF inflows surge as bitcoin price rally hits record high',source:'CoinDesk',link:'https://example.com/1'},
 {title:'Ethereum upgrade launch boosts ethereum staking adoption and growth',source:'Cointelegraph',link:'https://example.com/2'},
 {title:'Exchange hack warning as fraud investigation and liquidation risk rise',source:'CoinDesk',link:'https://example.com/3'},
 {title:'Bitcoin miners expand bitcoin treasury adoption partnership',source:'Cointelegraph',link:'https://example.com/4'},
 {title:'Regulation bill delay sparks market fear and selloff decline',source:'CoinDesk',link:'https://example.com/5'},
 {title:'Solana defi protocol launch drives volume growth and recovery',source:'Cointelegraph',link:'https://example.com/6'}];
const sum88=summarizeNews88(news88,3);
assert(sum88.ok && sum88.bullets.length===3 && sum88.headlineCount===6 && sum88.sources===2, 'V88 news summarizer bullets + counts');
assert(sum88.keywords[0].word==='bitcoin' && sum88.keywords[0].count>=3, 'V88 summarizer top keyword bitcoin');
assert(sum88.topics.some(x=>x.topic==='Bitcoin') && sum88.topics.some(x=>x.topic==='ETF'), 'V88 summarizer topics detected');
assert(sum88.positive>=3 && sum88.negative>=2 && ['positive','negative','neutral'].includes(sum88.sentimentLabel), 'V88 summarizer sentiment split');
assert(sum88.summary.includes('Extractive') && sum88.method.includes('no LLM'), 'V88 summarizer labelled extractive, no LLM');
assert(summarizeNews88([],5).ok===false && summarizeNews88(null,5).bullets.length===0, 'V88 summarizer empty safe');
assert(summarizeNews88(news88,99).bullets.length===6, 'V88 summarizer count clamped to headlines');
// Earnings calendar (simulated, fictional)
const earn88=earningsCalendar88(Date.UTC(2026,11,19),30,88);
assert(earn88.ok && earn88.simulated && earn88.rows.length===12 && earn88.upcoming+earn88.reported===12, 'V88 earnings calendar rows');
assert(earn88.rows.every((r,i,a)=>i===0||r.date>=a[i-1].date), 'V88 earnings sorted by date');
assert(earn88.rows.filter(r=>r.reported).every(r=>r.epsActual!==null&&r.surprisePct!==null), 'V88 reported earnings have actual + surprise');
assert(earn88.rows.filter(r=>!r.reported).every(r=>r.epsActual===null&&r.offsetDays>=0), 'V88 upcoming earnings have no actual');
assert(earningsCalendar88(Date.UTC(2026,11,19),30,88).rows[0].ticker===earn88.rows[0].ticker, 'V88 earnings deterministic');
assert(earningsCalendar88(Date.UTC(2026,11,19),999,88).windowDays===90, 'V88 earnings window clamped');
// Macro dashboard (simulated)
const macro88=macroDashboard88('US','base',88);
assert(macro88.ok && macro88.simulated && macro88.indicators.length===8 && macro88.score>=0 && macro88.score<=100, 'V88 macro dashboard indicators + score');
assert(macro88.indicators.every(x=>x.series.length===12 && ['improving','worsening','flat'].includes(x.status)), 'V88 macro series + status');
const stag88=macroDashboard88('US','stagflation',88);
assert(stag88.score<macro88.score && stag88.indicators[0].value<macro88.indicators[0].value, 'V88 stagflation lowers growth + score');
assert(macroDashboard88('XX','moon',88).region==='US' && macroDashboard88('XX','moon',88).scenario==='base', 'V88 macro invalid region/scenario safe');
// Central banks (simulated)
const banks88=centralBanks88(Date.UTC(2026,11,19),'base',88);
assert(banks88.ok && banks88.simulated && banks88.rows.length===8 && banks88.avgRate>0, 'V88 central bank tracker rows');
assert(banks88.rows.every(r=>r.probHike+r.probHold+r.probCut===100 && r.nextInDays>=3), 'V88 bank probabilities sum to 100');
assert(centralBanks88(Date.UTC(2026,11,19),'hawkish',88).avgRate>banks88.avgRate, 'V88 hawkish scenario raises simulated rates');
assert(centralBanks88(Date.UTC(2026,11,19),'dovish',88).rows.every(r=>r.lastMoveBps===-25), 'V88 dovish last move cuts');
// Inflation tracker (simulated)
const infl88=inflationTracker88('EU','base',88);
assert(infl88.ok && infl88.simulated && infl88.rows.length===5 && infl88.focus.region==='EU', 'V88 inflation tracker regions + focus');
assert(infl88.rows.every(r=>r.series.length===12 && Math.abs(r.gap-(r.cpi-2))<0.011), 'V88 inflation gap to target + series');
assert(inflationTracker88('US','stagflation',88).focus.cpi>inflationTracker88('US','base',88).focus.cpi, 'V88 stagflation raises simulated CPI');
assert(inflationTracker88('US','hawkish',88).focus.cpi<inflationTracker88('US','base',88).focus.cpi, 'V88 hawkish lowers simulated CPI');
// Yield curve (simulated)
const curve88=yieldCurve88('base',88);
assert(curve88.ok && curve88.simulated && curve88.points.length===10 && curve88.points[0].label==='3M' && curve88.points[9].label==='30Y', 'V88 yield curve tenors');
assert(Math.abs(curve88.spread2s10sBps-(curve88.y10-curve88.y2)*100)<0.2, 'V88 2s10s spread math');
assert(curve88.shape.startsWith('normal') && curve88.spread2s10sBps>25, 'V88 base curve normal shape');
const curveHawk88=yieldCurve88('hawkish',88);
assert(curveHawk88.spread2s10sBps<curve88.spread2s10sBps && curveHawk88.points[0].yieldPct>curve88.points[0].yieldPct, 'V88 hawkish curve flattens/inverts front end');
assert(yieldCurve88('base',88).points[7].yieldPct===curve88.points[7].yieldPct, 'V88 yield curve deterministic');
// Defaults / sanitize / wiring
assert(defaultV88().region==='US' && defaultV88().scenario==='base' && defaultV88().seed===88, 'V88 defaults');
const san88=sanitizeV88({region:'EU',scenario:'dovish',summaryCount:99,earningsDays:999,seed:0,
 log:[{ts:1,region:'US',scenario:'base',macroScore:150,regime:'Expansion',cpi:2.8,spread2s10sBps:42},
      {ts:2,region:'XX',regime:'Expansion'},{ts:3,region:'US',regime:'moon'}]});
assert(san88.region==='EU' && san88.scenario==='dovish' && san88.summaryCount===10 && san88.earningsDays===90 && san88.seed===1, 'V88 sanitize clamps');
assert(san88.log.length===1 && san88.log[0].macroScore===100 && san88.log[0].regime==='Expansion', 'V88 sanitize log invalid dropped');
assert(sanitizeV88('nope').log.length===0 && shortcutMap()['Alt+K']==='macro', 'V88 safe defaults + shortcut');
assert(commandCatalog([{id:'macro',label:'Macro & News'}],[]).some(c=>c.id==='action:macro'), 'V88 command catalog macro action');
assert(lazyPlan81('macro',[]).run.join()==='v88', 'V88 lazy macro plan');
assert(simSeries88(100,1,0,12,88).length===12 && hash88('btc')===hash88('btc') && hash88('btc')!==hash88('eth'), 'V88 sim series + hash deterministic');



// ---- V89: simulated social sentiment, influencers, meme scanner, airdrops, presales, rug detector ----
const sent89=socialSentiment89('all',89);
assert(sent89.ok && sent89.simulated && sent89.rows.length===4 && sent89.totalMentions>0, 'V89 social sentiment platforms + mentions');
assert(sent89.rows.every(r=>r.score>=-100&&r.score<=100&&r.bullishPct+r.bearishPct<=100.1&&r.trending.length===2), 'V89 sentiment scores + split + trending');
assert(sent89.aggregate>=-100 && sent89.aggregate<=100 && sent89.aggregateLabel.includes('simulated'), 'V89 sentiment aggregate labelled simulated');
assert(socialSentiment89('telegram',89).rows.length===1 && socialSentiment89('telegram',89).rows[0].platform==='telegram', 'V89 sentiment platform filter');
assert(socialSentiment89('moon',89).platform==='all' && socialSentiment89('all',89).aggregate===sent89.aggregate, 'V89 sentiment invalid platform safe + deterministic');
assert(sentimentLabel89(80).startsWith('euphoric') && sentimentLabel89(0).startsWith('neutral') && sentimentLabel89(-80).startsWith('fearful'), 'V89 sentiment labels');
// Influencers (simulated, fictional)
const inf89=influencerTracker89('all',89);
assert(inf89.ok && inf89.simulated && inf89.rows.length===10 && inf89.total===10, 'V89 influencer tracker rows');
assert(inf89.rows.every((r,i,a)=>i===0||a[i-1].influenceScore>=r.influenceScore) && inf89.rows[0].rank===1, 'V89 influencers ranked by influence');
assert(inf89.rows.every(r=>r.handle.startsWith('@')&&r.shillScore>=0&&r.shillScore<=100&&r.accuracySimPct>=0&&r.accuracySimPct<=100), 'V89 influencer shill + accuracy ranges');
assert(inf89.topShill.shillScore===Math.max(...inf89.rows.map(r=>r.shillScore)), 'V89 top shiller identified');
assert(influencerTracker89('x',89).rows.every(r=>r.platform==='x') && influencerTracker89('x',89).rows.length>=2, 'V89 influencer platform filter');
assert(influencerTracker89('all',89).rows[0].handle===inf89.rows[0].handle, 'V89 influencers deterministic');
// Meme scanner (simulated, fictional)
const meme89=memeScanner89(89,0,'all');
assert(meme89.ok && meme89.simulated && meme89.rows.length===12 && meme89.total===12, 'V89 meme scanner rows');
assert(meme89.rows.every((r,i,a)=>i===0||a[i-1].score>=r.score), 'V89 memes sorted by score');
assert(meme89.rows.every(r=>r.score>=0&&r.score<=100&&['low','medium','high','extreme'].includes(r.risk)&&r.liquidityUsd>0&&r.holders>0), 'V89 meme score + risk ranges');
assert(meme89.best.score>=meme89.worst.score && meme89.highRisk===meme89.rows.filter(r=>r.risk==='high'||r.risk==='extreme').length, 'V89 meme best/worst + high-risk count');
assert(memeScanner89(89,90,'all').rows.every(r=>r.score>=90), 'V89 meme min-score filter');
assert(memeScanner89(89,0,'extreme').rows.every(r=>r.risk==='extreme'), 'V89 meme risk filter');
assert(memeScanner89(89,999,'moon').minScore===100 && memeScanner89(89,0,'moon').riskFilter==='all', 'V89 meme filters clamped + invalid safe');
assert(memeScanner89(89,0,'all').rows[0].ticker===meme89.rows[0].ticker && memeRisk89(80)==='low' && memeRisk89(10)==='extreme', 'V89 memes deterministic + risk bands');
// Airdrops (simulated, fictional)
const drop89=airdropTracker89(Date.UTC(2026,11,19),89);
assert(drop89.ok && drop89.simulated && drop89.rows.length===10, 'V89 airdrop tracker rows');
assert(drop89.rows.every((r,i,a)=>i===0||r.deadline>=a[i-1].deadline), 'V89 airdrops sorted by deadline');
assert(drop89.active+drop89.upcoming+drop89.ended===10 && drop89.rows.every(r=>r.eligibilityScore>=0&&r.eligibilityScore<=100&&r.estValueSimUsd>=0), 'V89 airdrop status counts + ranges');
assert(drop89.note.includes('drainer'), 'V89 airdrop drainer warning');
assert(airdropTracker89(Date.UTC(2026,11,19),89).rows[0].project===drop89.rows[0].project, 'V89 airdrops deterministic');
// Presales (simulated, fictional)
const pre89=presaleScanner89(Date.UTC(2026,11,19),89);
assert(pre89.ok && pre89.simulated && pre89.rows.length===10, 'V89 presale scanner rows');
assert(pre89.rows.every((r,i,a)=>i===0||a[i-1].riskScore>=r.riskScore), 'V89 presales ranked by risk');
assert(pre89.rows.every(r=>r.riskScore>=0&&r.riskScore<=100&&r.pctFilled>=0&&r.pctFilled<=100&&r.raisedSimUsd<=r.hardCapUsd), 'V89 presale risk + raise ranges');
assert(pre89.highRisk===pre89.rows.filter(r=>r.risk==='high'||r.risk==='extreme').length && pre89.note.includes('no buy button'), 'V89 presale high-risk count + no-buy note');
assert(presaleScanner89(Date.UTC(2026,11,19),89).rows[0].project===pre89.rows[0].project, 'V89 presales deterministic');
// Rug detector (educational)
const rugBad89=rugDetector89({liquidityUsd:3000,lpBurnedPct:0,top10Pct:72,mintAuthority:true,freezeAuthority:true,ownerRenounced:false,contractVerified:false,audit:false,teamDoxxed:false,websiteAgeDays:3,promisedReturnPctMonthly:40,socialHypeScore:95});
assert(rugBad89.ok && rugBad89.educational && rugBad89.score===100 && rugBad89.label==='extreme rug risk', 'V89 rug detector extreme profile capped at 100');
assert(rugBad89.critical>=4 && rugBad89.flags.some(f=>f.text.includes('Mint authority')) && rugBad89.flags.some(f=>f.text.includes('Promised returns')), 'V89 rug critical flags named');
const rugClean89=rugDetector89({liquidityUsd:2000000,lpBurnedPct:100,top10Pct:12,mintAuthority:false,freezeAuthority:false,ownerRenounced:true,contractVerified:true,audit:true,teamDoxxed:true,websiteAgeDays:900,promisedReturnPctMonthly:0,socialHypeScore:30});
assert(rugClean89.score===0 && rugClean89.label==='lower rug risk' && rugClean89.flags.length===0 && rugClean89.positives.length>=4, 'V89 rug cleaner profile lower risk');
assert(rugClean89.verdict.includes('never safe') && rugClean89.checklist.length===6, 'V89 rug verdict never-safe + checklist');
assert(rugDetector89(null).score>50 && rugDetector89('nope').educational, 'V89 rug empty input safe + risky');
const rugFromMeme89=rugDetector89(rugInputFromMeme89(meme89.worst));
assert(rugFromMeme89.score>=rugDetector89(rugInputFromMeme89(meme89.best)).score, 'V89 rug from meme worst >= best');
assert(rugInputFromMeme89(null).top10Pct===100 && rugInputFromMeme89(meme89.best).liquidityUsd===meme89.best.liquidityUsd, 'V89 rug input mapping safe');
// Defaults / sanitize / wiring
assert(defaultV89().platform==='all' && defaultV89().seed===89 && defaultV89().focus==='SIMDOGE', 'V89 defaults');
const san89=sanitizeV89({platform:'telegram',riskFilter:'high',minScore:250,seed:0,focus:'MOONCAT',
 log:[{ts:1,platform:'x',sentimentScore:250,memeCount:5,airdropCount:2,presaleCount:3,highRiskCount:4},
      {ts:2,platform:'moon',sentimentScore:0}]});
assert(san89.platform==='telegram' && san89.riskFilter==='high' && san89.minScore===100 && san89.seed===1 && san89.focus==='MOONCAT', 'V89 sanitize clamps');
assert(san89.log.length===1 && san89.log[0].sentimentScore===100 && san89.log[0].highRiskCount===4, 'V89 sanitize log invalid dropped');
assert(sanitizeV89({focus:'BTC'}).focus==='SIMDOGE' && sanitizeV89('nope').log.length===0, 'V89 sanitize focus validation + safe defaults');
assert(shortcutMap()['Alt+9']==='socialbuzz', 'V89 shortcut');
assert(commandCatalog([{id:'socialbuzz',label:'Social Buzz'}],[]).some(c=>c.id==='action:socialbuzz'), 'V89 command catalog buzz action');
assert(lazyPlan81('socialbuzz',[]).run.join()==='v89', 'V89 lazy social-buzz plan');
assert(memeTickers89().length===12 && platforms89().length===4 && hash89('sim')===hash89('sim'), 'V89 tickers/platforms/hash');




// ---- V90: AI auto-rebalancer, tax-loss harvesting, dividends, bond ladder, real estate, retirement ----
const reb90=autoRebalancer90('balanced',10000);
assert(reb90.ok && reb90.simulated && reb90.rows.length===6 && reb90.targetSum===100 && reb90.currentSum===100, 'V90 rebalancer rows + weights sum 100');
assert(Math.abs(reb90.rows.reduce((s,r)=>s+r.tradeUsd,0))<0.01, 'V90 rebalancer paper trades net to zero');
assert(reb90.rows.find(r=>r.asset==='Bonds').action==='BUY (paper)' && reb90.rows.find(r=>r.asset==='Crypto paper').action==='SELL (paper)', 'V90 rebalancer buy underweight / sell overweight');
assert(autoRebalancer90('aggressive',10000).expectedReturnPct>autoRebalancer90('conservative',10000).expectedReturnPct, 'V90 aggressive expected return > conservative (assumption)');
assert(autoRebalancer90('moon',10000).profile==='balanced' && reb90.note.includes('no orders'), 'V90 rebalancer invalid profile safe + no-orders note');
const har90=taxLossHarvesting90(10000,20);
assert(har90.ok && har90.simulated && har90.rows.length===8 && har90.candidates===5, 'V90 harvest lots + candidates');
assert(har90.totalGains===1400 && har90.totalLosses===1150 && har90.harvestable===1150, 'V90 harvest gains/losses/harvestable');
assert(har90.taxSaved===230 && har90.netGainAfter===250 && har90.washSaleDays===31, 'V90 harvest tax saved + net gain + wash-sale days');
assert(har90.rows[0].gain<=har90.rows[har90.rows.length-1].gain && har90.note.includes('not tax advice'), 'V90 harvest sorted + not-tax-advice note');
assert(taxLossHarvesting90(10000,999).taxRatePct===60, 'V90 harvest tax rate clamped');
const div90=dividendTracker90(10000);
assert(div90.ok && div90.simulated && div90.rows.length===6 && div90.annualIncome>300 && div90.annualIncome<500, 'V90 dividend tracker income range');
assert(Math.abs(div90.monthlyIncome-div90.annualIncome/12)<0.02 && div90.weightedYieldPct>3 && div90.weightedYieldPct<5, 'V90 dividend monthly + weighted yield');
assert(div90.drip10yValue>10000 && div90.drip10yIncome>div90.annualIncome && div90.note.includes('never guaranteed'), 'V90 dividend DRIP projection + warning');
const bond90=bondLadder90(10000);
assert(bond90.ok && bond90.simulated && bond90.rows.length===6 && bond90.rows[0].maturityYears===1 && bond90.rows[5].maturityYears===10, 'V90 bond ladder rungs 1-10y');
assert(bond90.annualIncome===427 && bond90.weightedYieldPct===4.27, 'V90 bond ladder income + weighted yield');
assert(bond90.weightedMaturity===3.9 && bond90.durationApprox>3.5 && bond90.durationApprox<3.9 && bond90.note.includes('default'), 'V90 bond maturity/duration + default warning');
const est90=realEstateSim90(10000);
assert(est90.ok && est90.simulated && est90.price===50000 && est90.loan===40000 && est90.downPayment===10000, 'V90 real-estate price/loan/down');
assert(est90.monthlyPayment>200 && est90.monthlyPayment<230 && est90.grossRentMonthly===250, 'V90 real-estate mortgage + rent');
assert(est90.capRatePct>0 && est90.equity10y>10000 && est90.rows.length===11 && est90.note.includes('illiquidity'), 'V90 real-estate cap rate/equity/rows + warning');
const ret90=retirementPlanner90(10000,300,20,7,2,250000);
assert(ret90.ok && ret90.simulated && ret90.futureValue>180000 && ret90.futureValue<210000, 'V90 retirement future value range');
assert(ret90.lowValue<ret90.futureValue && ret90.futureValue<ret90.highValue, 'V90 retirement low/base/high band');
assert(ret90.contributions===82000 && ret90.growth===Math.round((ret90.futureValue-82000)*100)/100, 'V90 retirement contributions + growth');
assert(ret90.realValue<ret90.futureValue && ret90.neededMonthly>300 && ret90.goalPct>70 && ret90.goalPct<90, 'V90 retirement real value + needed saving + goal %');
assert(ret90.rows[0].year===0 && ret90.rows[ret90.rows.length-1].year===20 && ret90.note.includes('not a promise'), 'V90 retirement rows + disclaimer');
assert(retirementPlanner90(10000,300,20,0,0,10000).neededMonthly===0, 'V90 retirement goal already covered needs 0');
const wm90=wealthModel90(defaultV90());
assert(wm90.rebalancer.ok && wm90.harvest.ok && wm90.dividends.ok && wm90.bonds.ok && wm90.estate.ok && wm90.retirement.ok, 'V90 wealth model aggregates all six');
assert(defaultV90().profile==='balanced' && defaultV90().seed===90 && wealthProfiles90().length===4, 'V90 defaults + profiles');
const san90=sanitizeV90({profile:'growth',capital:50,monthly:-5,years:99,returnPct:99,inflationPct:99,taxRatePct:99,goal:1,seed:0,
 log:[{ts:1,profile:'growth',capital:10000,retirementFv:200000,goalPct:80,taxSaved:230,dividendIncome:400,bondIncome:424,rentCashflow:-50},
      {ts:2,profile:'moon',capital:1}]});
assert(san90.profile==='growth' && san90.capital===100 && san90.monthly===0 && san90.years===50 && san90.returnPct===20 && san90.taxRatePct===60 && san90.seed===1, 'V90 sanitize clamps');
assert(san90.log.length===1 && san90.log[0].taxSaved===230 && san90.log[0].rentCashflow===-50, 'V90 sanitize log invalid dropped');
assert(sanitizeV90('nope').log.length===0 && sanitizeV90({profile:'moon'}).profile==='balanced', 'V90 sanitize safe defaults');
assert(shortcutMap()['Alt+0']==='wealth', 'V90 shortcut');
assert(commandCatalog([{id:'wealth',label:'Wealth Planner'}],[]).some(c=>c.id==='action:wealth'), 'V90 command catalog wealth action');
assert(lazyPlan81('wealth',[]).run.join()==='v90', 'V90 lazy wealth plan');


// ---- V91: game center trading game, prediction battle, daily challenges, spin wheel, treasure hunt, seasons ----
const mv91=tradingGameMove91(91,0,'BTCUSDT');
assert(mv91.ok && mv91.simulated && mv91.movePct===-2.78 && mv91.direction==='down' && mv91.path.length===12, 'V91 trading game seeded move + path');
assert(tradingGameMove91(91,0,'BTCUSDT').movePct===mv91.movePct && tradingGameMove91(91,1,'BTCUSDT').movePct!==mv91.movePct, 'V91 trading game deterministic per round');
assert(tradingGameMove91(91,0,'MOON').symbol==='BTCUSDT' && mv91.note.includes('not a prediction'), 'V91 trading game invalid symbol safe + note');
const play91=tradingGamePlay91(1000,50,'short',91,0,'BTCUSDT');
assert(play91.win && play91.pnl===40 && play91.chipsAfter===1040 && play91.payoutMultiple===1.8, 'V91 trading game win pays 1.8x stake in chips');
const lose91=tradingGamePlay91(1000,50,'long',91,0,'BTCUSDT');
assert(!lose91.win && lose91.pnl===-50 && lose91.chipsAfter===950 && lose91.note.includes('not gambling'), 'V91 trading game loss costs stake + disclaimer');
assert(tradingGamePlay91(30,999,'long',91,0,'BTCUSDT').stake===30, 'V91 trading game stake capped at chips');
assert(tradingGamePlay91(5,50,'long',91,0,'BTCUSDT').ok===false, 'V91 trading game out of chips blocked');
const bat91=predictionBattle91(91,0,'BTCUSDT','up');
assert(bat91.ok && bat91.simulated && bat91.aiChoice==='up' && bat91.actual==='up' && bat91.winner==='draw' && bat91.playerPoints===10 && bat91.aiPoints===10, 'V91 prediction battle both correct = draw, 10 pts each');
const batDown91=predictionBattle91(91,0,'BTCUSDT','down');
assert(batDown91.winner==='ai' && batDown91.playerPoints===0 && batDown91.aiConfidence>=52 && batDown91.aiConfidence<=90, 'V91 prediction battle AI win + confidence range');
assert(predictionBattle91(91,0,'BTCUSDT','up').movePct===bat91.movePct && bat91.note.includes('no real forecasting'), 'V91 battle deterministic + AI disclaimer');
const ch91=dailyChallenges91('2026-12-19',{game:4,battle:2,win:2,spin:1,treasure:5},[]);
assert(ch91.ok && ch91.rows.length===5 && ch91.completed===5 && ch91.claimableQex===170, 'V91 daily challenges all complete + claimable QEX');
const chPart91=dailyChallenges91('2026-12-19',{game:3,battle:2,win:2,spin:1,treasure:5},['2026-12-19:play-battle']);
assert(chPart91.completed===4 && chPart91.rows[0].complete===false && chPart91.rows[1].claimed && !chPart91.rows[1].claimable && chPart91.claimableQex===110, 'V91 challenges progress + claimed not re-claimable');
assert(challengeDefs91('2026-12-19')[0].target>=2 && challengeDefs91('2026-12-19')[0].target<=4 && ch91.note.includes('UTC midnight'), 'V91 challenge targets rotate by day + reset note');
const spin91=spinWheel91('2026-12-19',91);
assert(spin91.ok && spin91.segments.length===8 && spin91.weights.reduce((s,w)=>s+w,0)===100 && spin91.reward===5 && spin91.index===0, 'V91 spin wheel seeded segment + weights sum 100');
assert(spin91.expectedQex===11.9 && spin91.freeSpinsPerDay===1 && spin91.angle>1800 && spin91.note.includes('not a token'), 'V91 spin expected value + once/day + disclaimer');
assert(spinWheel91('2026-12-19',91).reward===spin91.reward && spinSegments91().includes(100), 'V91 spin deterministic per day');
const pos91=treasurePositions91('2026-12-19',91);
assert(pos91.length===3 && new Set(pos91.map(p=>p.cell)).size===3 && pos91.map(p=>p.reward).join()==='25,50,100', 'V91 treasure 3 distinct caches 25/50/100');
const dig91=treasureDig91('2026-12-19',91,pos91[2].cell,[],0);
assert(dig91.ok && dig91.found && dig91.reward===100 && dig91.attemptsLeft===7 && dig91.treasuresFound===1, 'V91 treasure dig finds 100 QEX cache');
const emptyCell91=[...Array(25).keys()].find(c=>!pos91.some(p=>p.cell===c));
const miss91=treasureDig91('2026-12-19',91,emptyCell91,[],0);
assert(miss91.ok && !miss91.found && miss91.reward===0 && miss91.attempts===1, 'V91 treasure miss uses a dig, no reward');
assert(treasureDig91('2026-12-19',91,pos91[0].cell,[pos91[0].cell],1).ok===false, 'V91 treasure re-dig blocked');
assert(treasureDig91('2026-12-19',91,emptyCell91,[],8).ok===false, 'V91 treasure 8 digs/day cap');
assert(treasureDig91('2026-12-19',91,99,[],0).ok===false && dig91.note.includes('paper points'), 'V91 treasure invalid cell + disclaimer');
const season91=seasonFor91(Date.UTC(2026,11,19));
assert(season91.id==='2026-12' && season91.daysLeft===13, 'V91 season id + days left');
const board91=seasonBoard91('2026-12',0,91);
assert(board91.rows.length===10 && board91.yourRank===10 && board91.rows[0].rank===1 && board91.note.includes('simulated players'), 'V91 season board 9 simulated + you');
assert(seasonBoard91('2026-12',1000,91).yourRank===1 && seasonBoard91('2026-12',1000,91).yourRewardQex===500, 'V91 season top rank reward 500 QEX');
assert(seasonReward91(2)===300 && seasonReward91(3)===200 && seasonReward91(10)===50 && seasonReward91(11)===0, 'V91 season reward tiers');
assert(seasonBoard91('2026-12',0,91).rows[0].score===board91.rows[0].score, 'V91 season simulated scores deterministic');
const model91=gameModel91(defaultV91(),Date.UTC(2026,11,19,12));
assert(model91.today==='2026-12-19' && model91.spinAvailable && model91.attemptsLeft===8 && model91.season.id==='2026-12', 'V91 game model fresh day/season');
const stale91=gameModel91({...defaultV91(),dayKey:'2026-12-18',daily:{game:9,battle:9,spin:1,treasure:9,win:9},huntDay:'2026-12-18',dug:[1,2],attempts:8,lastSpinDay:'2026-12-19',seasonId:'2026-11',seasonScore:999},Date.UTC(2026,11,19,12));
assert(stale91.v.daily.game===0 && stale91.v.dug.length===0 && stale91.v.attempts===0 && !stale91.spinAvailable && stale91.v.seasonScore===0, 'V91 daily/hunt/season rollover resets, spin stays used');
const san91=sanitizeV91({symbol:'MOON',seed:0,chips:-5,round:3,wins:2,streak:99,bestStreak:4,dayKey:'19-12-2026',daily:{game:9999,spin:99},claimedChallenges:['2026-12-19:play-game','bogus'],lastSpinDay:'2026-12-19',dug:[1,1,99,7],found:[7,7,8,9,10],attempts:99,seasonId:'Dec',claimedSeasons:['2026-12','nope'],log:[{ts:1,kind:'spin',points:50,score:10},{ts:2,kind:'moon',points:1}]});
assert(san91.symbol==='BTCUSDT' && san91.seed===1 && san91.chips===0 && san91.dayKey==='' && san91.daily.game===1000 && san91.daily.spin===10, 'V91 sanitize clamps + invalid day dropped');
assert(san91.claimedChallenges.length===1 && san91.dug.join()==='1,7' && san91.found.length===3 && san91.attempts===8 && san91.seasonId==='' && san91.claimedSeasons.length===1, 'V91 sanitize claims/cells/season validation');
assert(san91.log.length===1 && san91.log[0].kind==='spin' && sanitizeV91('nope').chips===1000 && defaultV91().seed===91, 'V91 sanitize log invalid dropped + safe defaults');
assert(shortcutMap()['Alt+1']==='gamecenter', 'V91 shortcut');
assert(commandCatalog([{id:'gamecenter',label:'Game Center'}],[]).some(c=>c.id==='action:gamecenter'), 'V91 command catalog game action');
assert(lazyPlan81('gamecenter',[]).run.join()==='v91', 'V91 lazy game-center plan');
assert(dayKey91(Date.UTC(2026,0,5))==='2026-01-05' && gameSymbols91().length===8 && hash91('x')===hash91('x'), 'V91 day key/symbols/hash');


// ---- V92: AI avatar generator, NFT fusion, NFT staking QEX, collection floor, trait rarity, mint calendar ----
const av92=avatarGenerate92('turbo mechanic robot with golden wrench','mechanic',92);
assert(av92.ok && av92.simulated && av92.name==='Piston Mechanic #134' && av92.power===92 && av92.traits.tool==='Impact Drill', 'V92 avatar deterministic name/power/traits');
assert(avatarGenerate92('turbo mechanic robot with golden wrench','mechanic',92).name===av92.name && avatarGenerate92('turbo mechanic robot with golden wrench','mechanic',93).seed===93, 'V92 avatar same inputs same robot');
assert(avatarGenerate92('x','bogus',0).style==='mechanic' && avatarGenerate92('x','bogus',0).seed===1 && avatarStyles92().length===6, 'V92 avatar invalid style/seed safe');
assert(av92.note.includes('not an external AI') && avatarGenerate92('','gold',7).prompt==='robot mechanic', 'V92 avatar disclaimer + empty prompt fallback');
const avSvg92=avatarSvg92(av92);
assert(avSvg92.startsWith('<svg') && avSvg92.includes('Piston Mechanic #134') && avSvg92.length>1000, 'V92 avatar SVG renders name');
assert(avatarSvg92(null).startsWith('<svg') && rarityRank92('legendary')===3 && rarityName92(9)==='legendary' && rarityName92(-1)==='common', 'V92 avatar svg fallback + rarity rank/name clamps');
const fus92=nftFusion92(2,6);
assert(fus92.ok && fus92.parentRarities.join()==='common,common' && fus92.rarity==='rare' && fus92.upgraded && fus92.power===50 && fus92.costQex===150, 'V92 fusion same rarity upgrades tier, 150 QEX');
const fusLeg92=nftFusion92(35,59);
assert(fusLeg92.rarity==='legendary' && !fusLeg92.upgraded && fusLeg92.power===100 && fusLeg92.traits.aura==='Golden Aura', 'V92 fusion legendary cap + power cap');
const fusMix92=nftFusion92(2,1);
assert(fusMix92.rarity==='epic' && !fusMix92.upgraded && fusMix92.power===71, 'V92 fusion mixed parents take higher rarity');
assert(nftFusion92(2,2).ok===false && nftFusion92(0,2).ok===false && nftFusion92(2,778).ok===false && fus92.note.includes('burned'), 'V92 fusion invalid parents blocked + burn note');
assert(nftStakeApy92('common')===12 && nftStakeApy92('rare')===25 && nftStakeApy92('epic')===45 && nftStakeApy92('legendary')===90, 'V92 staking APY by rarity');
const stakeLeg92=nftStakeReward92(35,0,30*86400000);
assert(stakeLeg92.ok && stakeLeg92.rarity==='legendary' && stakeLeg92.baseQex===777 && stakeLeg92.rewardQex===57.48 && stakeLeg92.perDayQex===1.9159, 'V92 staking legendary 30d reward');
assert(nftStakeReward92(2,0,365*86400000).rewardQex===6 && nftStakeReward92(2,1000,1000).rewardQex===0 && nftStakeReward92(999,0,1).ok===false, 'V92 staking common year / zero time / invalid');
assert(stakeLeg92.note.includes('no real yield'), 'V92 staking disclaimer');
const floor92=collectionFloor92('2026-12-19',92);
assert(floor92.ok && floor92.simulated && floor92.overallFloorQex===44 && floor92.floors.rare===114 && floor92.floors.epic===274 && floor92.floors.legendary===743, 'V92 floor simulated per rarity');
assert(floor92.supply.common===466 && floor92.supply.legendary===15 && floor92.history.length===14 && floor92.history[13].day==='2026-12-19' && floor92.history[13].floorQex===44, 'V92 floor supply + 14d history ends today');
assert(floor92.listedCount===62 && floor92.owners===387 && floor92.volume24hQex===2885 && floor92.note.includes('NOT a real market'), 'V92 floor stats + disclaimer');
assert(collectionFloor92('bogus',92).dayKey===dayKey92(Date.now()) && collectionFloor92('2026-12-19',92).floors.common===44, 'V92 floor invalid day safe + deterministic');
const traits92=traitRarity92();
assert(traits92.ok && traits92.totalTokens===777 && traits92.rows.length===48, 'V92 trait rarity rows over 777');
assert(traits92.rows[0].category==='aura' && traits92.rows[0].value==='Golden Aura' && traits92.rows[0].count===15 && traits92.rows[0].rarityScore===51.8, 'V92 rarest trait Golden Aura 15/777');
const rarityRows92=traits92.rows.filter(r=>r.category==='rarity');
assert(rarityRows92.map(r=>r.count).sort((a,b)=>a-b).join()==='15,78,218,466' && rarityRows92.reduce((sum,r)=>sum+r.count,0)===777, 'V92 rarity distribution 15/78/218/466');
for(const cat of ['background','body','visor','tool','accessory','eyes','aura']){
 assert(traits92.rows.filter(r=>r.category===cat).reduce((sum,r)=>sum+r.count,0)===777, 'V92 trait category sums to 777: '+cat);
}
const expl92=traitExplorer92('all','golden');
assert(expl92.matched===2 && expl92.rows[0].value==='Golden Aura' && traitExplorer92('tool','').rows.every(r=>r.category==='tool'), 'V92 trait explorer search + category filter');
assert(traitExplorer92('all','zzzz').matched===0 && traitRarity92()===traits92, 'V92 trait explorer no match + cached');
const cal92=mintCalendar92(Date.UTC(2026,11,19,12),14,92);
assert(cal92.ok && cal92.rows.length===14 && cal92.rows[0].dayKey==='2026-12-19' && cal92.rows[0].today && cal92.rows[0].name==='Void Garage' && cal92.rows[0].supply===93, 'V92 mint calendar starts today deterministic');
assert(cal92.rows[13].dayKey==='2027-01-01' && cal92.rows.every(r=>r.simulated && r.discountPct>=0 && r.hourUtc>=8 && r.hourUtc<=20), 'V92 mint calendar spans year, simulated rows');
assert(mintCalendar92(Date.UTC(2026,11,19),999,92).rows.length===31 && cal92.note.includes('fictional'), 'V92 mint calendar days clamp + disclaimer');
const san92=sanitizeV92({seed:0,avatar:{prompt:'x'.repeat(100),style:'bogus',seed:0,name:'Bot'},fused:[{id:'F1',parents:[2,6],rarity:'rare',power:50,traits:{tool:'Welder'},createdAt:5},{id:'bad',parents:[2,2],rarity:'rare'}],fusionCount:3,staked:[{tokenId:35,stakedAt:1,lastClaimAt:2,claimedQex:10},{tokenId:35,stakedAt:1},{tokenId:999}],totalStakedClaimed:25,reminders:['2026-12-20','bogus','2026-12-20'],log:[{ts:1,kind:'fusion',points:-150},{ts:2,kind:'moon',points:1}]});
assert(san92.seed===1 && san92.avatar.prompt.length===80 && san92.avatar.style==='mechanic' && san92.avatar.seed===1, 'V92 sanitize avatar clamps');
assert(san92.fused.length===1 && san92.fused[0].id==='F1' && san92.fused[0].traits.tool==='Welder' && san92.fusionCount===3, 'V92 sanitize fused invalid dropped');
assert(san92.staked.length===1 && san92.staked[0].tokenId===35 && san92.totalStakedClaimed===25 && san92.reminders.join()==='2026-12-20', 'V92 sanitize staked dedupe/invalid + reminders');
assert(san92.log.length===1 && san92.log[0].kind==='fusion' && sanitizeV92('nope').seed===92 && defaultV92().avatar.style==='mechanic', 'V92 sanitize log + safe defaults');
const model92=nftLabModel92({...defaultV92(),staked:[{tokenId:35,stakedAt:Date.UTC(2026,11,19,12)-30*86400000,lastClaimAt:Date.UTC(2026,11,19,12)-30*86400000,claimedQex:0}]},[2,35,35,999],Date.UTC(2026,11,19,12));
assert(model92.owned.join()==='2,35' && model92.stakedCount===1 && model92.pendingQex===57.48 && model92.floor.overallFloorQex===44 && model92.calendar.rows.length===14, 'V92 lab model owned/staked pending/floor/calendar');
assert(model92.collectionEstQex>0 && model92.note.includes('paper only') && dayKey92(Date.UTC(2026,0,5))==='2026-01-05' && hash92('x')===hash92('x'), 'V92 lab model estimate + helpers');
assert(shortcutMap()['Alt+2']==='nftlab', 'V92 shortcut');
assert(commandCatalog([{id:'nftlab',label:'NFT Lab'}],[]).some(c=>c.id==='action:nftlab'), 'V92 command catalog NFT Lab action');
assert(lazyPlan81('nftlab',[]).run.join()==='v92', 'V92 lazy NFT Lab plan');

// ---- V93 automation center ----
assert(voiceCommand93('price of BTC').action==='price'&&voiceCommand93('price of BTC').symbol==='BTCUSDT','V93 voice price command');
assert(voiceCommand93('generate daily report').action==='report','V93 voice report command');
assert(voiceCommand93('open portfolio').action==='open_view'&&voiceCommand93('open portfolio').view==='portfolio','V93 voice open view');
assert(voiceCommand93('start the robot').action==='robot_on'&&voiceCommand93('stop robot').action==='robot_off','V93 voice robot on/off');
assert(voiceCommand93('check alerts').action==='check_alerts'&&voiceCommand93('run rules').action==='run_rules','V93 voice alerts/rules');
assert(voiceCommand93('what is ethereum signal').symbol==='ETHUSDT','V93 voice coin detection');
const rep93=dailyReport93({dateKey:'2026-12-19',coins:[{symbol:'BTCUSDT',price:90000,changePct:3,signal:'BUY BIAS',score:40},{symbol:'ETHUSDT',price:3000,changePct:1,signal:'HOLD',score:10},{symbol:'SOLUSDT',price:200,changePct:-1,signal:'HOLD',score:-5}],portfolio:{value:10500,cash:8000,pnlPct:5,positions:2},tradesToday:2,robotOn:true,headlines:['BTC holds highs']});
assert(rep93.mood==='risk-on'&&rep93.topMover.symbol==='BTCUSDT'&&rep93.worstMover.symbol==='SOLUSDT','V93 daily report mood/movers');
assert(rep93.sections.length===5&&rep93.summary.includes('2026-12-19')&&rep93.summary.includes('Paper only'),'V93 daily report sections/summary');
assert(dailyReport93({coins:[{symbol:'BTCUSDT',changePct:-4}]}).mood==='risk-off','V93 daily report risk-off');
assert(dailyReport93({}).mood==='unknown','V93 daily report empty safe');
assert(smartAlertEval93({metric:'rsi',op:'<',threshold:35},{rsi:28}).triggered===true,'V93 smart alert single condition');
assert(smartAlertEval93({metric:'rsi',op:'<',threshold:35,metric2:'change',op2:'>',threshold2:2,combine:'AND'},{rsi:28,change:1}).triggered===false,'V93 smart alert AND blocks');
assert(smartAlertEval93({metric:'rsi',op:'<',threshold:35,metric2:'change',op2:'>',threshold2:2,combine:'OR'},{rsi:28,change:1}).triggered===true,'V93 smart alert OR fires');
assert(smartAlertEval93({metric:'rsi',op:'<',threshold:35},{rsi:null}).triggered===false,'V93 smart alert missing metric safe');
assert(smartAlertDue93({enabled:true,cooldownMin:60,repeat:'repeat',lastFiredAt:1000},1000+3600000)===true,'V93 smart alert cooldown due');
assert(smartAlertDue93({enabled:true,cooldownMin:60,repeat:'once',lastFiredAt:1000},999999999)===false,'V93 smart alert once only');
assert(smartAlertDue93({enabled:false,lastFiredAt:0},999999999)===false,'V93 smart alert disabled');
const ctx93={now:Date.UTC(2026,11,19,9,0),metrics:{BTCUSDT:{price:90000,change:3,rsi:28}},portfolioPnlPct:6};
assert(automationEval93({trigger:'rsi',symbol:'BTCUSDT',op:'<',threshold:35,action:'notify',enabled:true,cooldownMin:60,maxPerDay:5,lastFiredAt:0},ctx93).fire===true,'V93 rule RSI trigger fires');
assert(automationEval93({trigger:'price',symbol:'BTCUSDT',op:'>',threshold:100000,action:'notify',enabled:true,lastFiredAt:0},ctx93).fire===false,'V93 rule price not met');
assert(automationEval93({trigger:'daily_time',time:'08:00',action:'report',enabled:true,lastFiredAt:0,lastDay:''},ctx93).fire===true,'V93 rule daily time fires');
assert(automationEval93({trigger:'daily_time',time:'08:00',action:'report',enabled:true,lastFiredAt:0,lastDay:'2026-12-19',runsToday:1,maxPerDay:5},ctx93).fire===false,'V93 rule daily time once per day');
assert(automationEval93({trigger:'portfolio_pnl',op:'>',threshold:5,action:'notify',enabled:true,lastFiredAt:0},ctx93).fire===true,'V93 rule portfolio P/L fires');
assert(automationEval93({trigger:'rsi',symbol:'BTCUSDT',op:'<',threshold:35,enabled:true,cooldownMin:60,lastFiredAt:ctx93.now-1000},ctx93).reason==='cooldown','V93 rule cooldown blocks');
assert(automationEval93({trigger:'rsi',symbol:'BTCUSDT',op:'<',threshold:35,enabled:true,lastFiredAt:0,lastDay:'2026-12-19',runsToday:5,maxPerDay:5},ctx93).reason==='daily run limit','V93 rule daily limit blocks');
const wh93=webhookPayload93('alert',{symbol:'BTCUSDT',message:'hi',price:90000,changePct:3},ctx93.now);
assert(wh93.event==='quant.alert'&&wh93.paperOnly===true&&wh93.simulated===true&&wh93.data.symbol==='BTCUSDT','V93 webhook payload shape');
assert(webhookPayload93('bogus',{symbol:'NOPE'}).event==='quant.test','V93 webhook payload invalid safe');
assert(webhookSimulate93('http://example.com/hook',wh93).ok===false,'V93 webhook rejects non-https');
const whSim93=webhookSimulate93('https://example.com/hook',wh93);
assert([200,500].includes(whSim93.status)&&whSim93.latencyMs>0&&whSim93.note.includes('no network'),'V93 webhook simulated delivery');
assert(webhookSimulate93('https://example.com/hook',wh93).status===whSim93.status,'V93 webhook deterministic');
const tgCtx93={prices:{BTCUSDT:90000},changes:{BTCUSDT:3},signals:{BTCUSDT:'BUY BIAS'},portfolioValue:10500,cash:8000,openPositions:2,robotOn:true,qexPoints:120,smartAlerts:2,alertsFired:1,reportSummary:'Daily summary'};
assert(telegramCommand93('/start',tgCtx93).includes('simulated'),'V93 telegram /start');
assert(telegramCommand93('/price BTC',tgCtx93).includes('90,000'),'V93 telegram /price');
assert(telegramCommand93('/signal BTC',tgCtx93).includes('BUY BIAS'),'V93 telegram /signal');
assert(telegramCommand93('/portfolio',tgCtx93).includes('10,500'),'V93 telegram /portfolio');
assert(telegramCommand93('/robot',tgCtx93).includes('ON'),'V93 telegram /robot');
assert(telegramCommand93('/bogus',tgCtx93).includes('/help'),'V93 telegram unknown command');
assert(telegramCommand93('/price',{}).includes('No live'),'V93 telegram missing price safe');
const san93=sanitizeV93({seed:0,voice:{lang:'xx',rate:9,log:[{ts:1,kind:'heard',text:'hi'},{ts:2,kind:'bogus',text:'x'}]},report:{hour:99,history:[{dateKey:'2026-12-19',mood:'risk-on',summary:'s',ts:1},{dateKey:'bad',summary:'x'}]},smartAlerts:[{id:'a1',symbol:'BTCUSDT',metric:'rsi',op:'<',threshold:35,channel:'voice',cooldownMin:0},{id:'a1',symbol:'ETHUSDT',metric:'price',op:'>',threshold:1},{id:'a2',symbol:'NOPE',metric:'rsi',op:'<',threshold:1}],rules:[{id:'r1',trigger:'rsi',symbol:'BTCUSDT',op:'<',threshold:35,action:'paper_buy',amount:99999,maxPerDay:0},{id:'r2',trigger:'bogus',action:'notify'}],webhook:{url:'https://example.com/x',event:'bogus',log:[{ts:1,event:'quant.alert',status:200,latencyMs:50,host:'example.com'}]},telegram:{botName:'bad name!',chat:[{ts:1,from:'user',text:'/start'},{ts:2,from:'hacker',text:'x'}]}});
assert(san93.seed===1&&san93.voice.lang==='en-US'&&san93.voice.rate===2&&san93.voice.log.length===1,'V93 sanitize voice');
assert(san93.report.hour===23&&san93.report.history.length===1,'V93 sanitize report');
assert(san93.smartAlerts.length===1&&san93.smartAlerts[0].channel==='voice'&&san93.smartAlerts[0].cooldownMin===1,'V93 sanitize smart alerts dedupe/invalid');
assert(san93.rules.length===1&&san93.rules[0].amount===1000&&san93.rules[0].maxPerDay===1,'V93 sanitize rules amount cap');
assert(san93.webhook.event==='alert'&&san93.webhook.log.length===1,'V93 sanitize webhook');
assert(san93.telegram.botName==='QuantExtremeBot'&&san93.telegram.chat.length===1,'V93 sanitize telegram');
assert(sanitizeV93('nope').seed===93&&defaultV93().telegram.botName==='QuantExtremeBot','V93 defaults safe');

// ---- V94 global settings ----
assert(langMeta94('fr').locale==='fr-FR'&&langMeta94('es').label==='Español'&&langMeta94('de').short==='DE','V94 FR/ES/DE language meta');
assert(langMeta94('ar').code==='en'&&langMeta94('fr').dir==='ltr'&&langMeta94('xx').code==='en','V113 Arabic removed, falls back EN, LTR only');
assert(nextLang94('en')==='fr'&&nextLang94('fr')==='es'&&nextLang94('es')==='de'&&nextLang94('de')==='en'&&nextLang94('ar')==='fr','V113 language cycle EN FR ES DE');
assert(convertDisplay94(10000,{currency:'MAD',rates:{EUR:0.92,MAD:9.9}}).value===99000,'V94 MAD display conversion');
assert(convertDisplay94(10000,{currency:'EUR',rates:{EUR:0.92,MAD:9.9}}).value===9200,'V94 EUR display conversion');
assert(convertDisplay94(10000,{currency:'USD'}).value===10000&&convertDisplay94(100,{currency:'GBP'}).currency==='USD','V94 USD + invalid currency fallback');
assert(formatDisplay94(10000,{currency:'MAD',lang:'en'}).includes('99,000'),'V94 MAD formatting');
assert(formatDisplay94(10000,{currency:'EUR',lang:'en'}).includes('9,200'),'V94 EUR formatting');
assert(formatInZone94(Date.UTC(2026,11,19,12,0,0),'UTC','en-GB').time.startsWith('12:00'),'V94 timezone UTC format');
assert(formatInZone94(Date.UTC(2026,11,19,12,0,0),'America/New_York','en-GB').time.startsWith('07:00'),'V94 timezone New York offset');
assert(formatInZone94(Date.UTC(2026,11,19,12,0,0),'Bogus/Zone','en-GB').zone==='UTC','V94 invalid timezone fallback');
assert(timezoneList94().includes('Africa/Casablanca')&&timezoneList94().includes('Europe/Amsterdam'),'V94 timezone list');
assert(refreshPlan94({refreshSec:30,pauseHidden:true},false,true).enabled===true,'V94 refresh on');
assert(refreshPlan94({refreshSec:30,pauseHidden:true},true,true).reason==='hidden','V94 refresh pauses hidden');
assert(refreshPlan94({refreshSec:0},false,true).enabled===false&&refreshPlan94({refreshSec:15},false,false).reason==='offline','V94 refresh off/offline');
const slot94=backupSlot94(JSON.stringify({cash:9000,trades:[{side:'BUY'},{side:'SELL'}]}),'Before test',Date.UTC(2026,11,19,12));
assert(slot94.name==='Before test'&&slot94.trades===2&&slot94.cash===9000&&slot94.size>0&&slot94.hash.length>0,'V94 backup slot metadata');
assert(backupSlot94('not json','x',1000).trades===0,'V94 backup slot invalid payload safe');
const slots94=backupSlots94([slot94],backupSlot94('{}','Second',Date.UTC(2026,11,19,13)));
assert(slots94.length===2&&slots94[0].name==='Second','V94 backup slots newest first');
assert(backupSlots94(Array.from({length:5},(_,i)=>({id:'b'+i,name:'B'+i,ts:i})),{id:'new',name:'New',ts:99}).length===5,'V94 backup slots capped at 5');
const san94=sanitizeV94({seed:0,lang:'fr',rtlMode:'on',currency:'MAD',rates:{EUR:99,MAD:0},timezone:'Africa/Casablanca',refreshSec:45,pauseHidden:false,autoBackup:true,backupSlots:[slot94,slot94,{id:'',name:'bad'}],log:[{ts:1,kind:'backup',text:'ok'},{ts:2,kind:'moon',text:'x'}]});
assert(san94.seed===1&&san94.lang==='fr'&&san94.rtlMode==='off'&&san94.currency==='MAD','V94 sanitize lang/rtl/currency');
assert(san94.rates.EUR===5&&san94.rates.MAD===1&&san94.timezone==='Africa/Casablanca'&&san94.refreshSec===30,'V94 sanitize rates/timezone/refresh clamps');
assert(san94.backupSlots.length===1&&san94.log.length===1&&san94.autoBackup===true&&san94.pauseHidden===false,'V94 sanitize slots dedupe/log/flags');
assert(sanitizeV94('nope').seed===94&&defaultV94().currency==='USD'&&defaultV94().refreshSec===30,'V94 defaults safe');
assert(shortcutMap()['Alt+3']==='global'&&shortcutMap()['Alt+4']==='changelog','V95 shortcut Alt+4 changelog');
assert(lazyPlan81('global',[]).run.join()==='v94'&&lazyPlan81('changelog',[]).run.join()==='v95','V95 lazy global+changelog plan');


// ---- V95 final polish: changelog / audit / bundle / SEO ----
const cl95=changelog95();
assert(cl95[1].v==='V133'&&cl95[2].v==='V132'&&cl95[3].v==='V131'&&cl95[4].v==='V130'&&cl95[5].v==='V129'&&cl95[6].v==='V128'&&cl95[7].v==='V127'&&cl95[8].v==='V126'&&cl95[9].v==='V125'&&cl95[10].v==='V124'&&cl95[11].v==='V123'&&cl95[12].v==='V122'&&cl95[cl95.length-1].v==='V26'&&cl95.length>=30,'V123 changelog spans V123..V26');
assert(new Set(cl95.map(e=>e.v)).size===cl95.length,'V95 changelog versions unique');
assert(filterChangelog95(cl95,'robot','all').length>=2&&filterChangelog95(cl95,'robot','all').every(e=>(e.v+e.title+e.items.join(' ')).toLowerCase().includes('robot')),'V95 changelog search robot');
assert(filterChangelog95(cl95,'','major').every(e=>['V26','V27','V28','V29','V30','V31','V32','V33','V34','V66'].includes(e.v)),'V95 changelog major filter');
assert(filterChangelog95(cl95,'','recent').every(e=>parseInt(e.v.slice(1),10)>=90)&&filterChangelog95(cl95,'','recent')[0].v==='V134','V95 changelog recent filter');
assert(filterChangelog95(cl95,'zzzznope','all').length===0&&filterChangelog95(null,'x','bogus').length===0,'V95 changelog no-match/invalid safe');
const au95=auditSummary95([{name:'a',ok:true},{name:'b',ok:true},{name:'c',ok:false}]);
assert(au95.total===3&&au95.passed===2&&au95.failed===1&&au95.score===67&&au95.failures.join()==='c','V95 audit summary score/failures');
assert(auditSummary95([{name:'x',ok:true}]).grade==='A'&&auditSummary95([]).score===0,'V95 audit grade A + empty safe');
const bun95=bundleReport95([{name:'https://x/app.js',transferSize:300000,decodedBodySize:980000,duration:120},{name:'https://x/style.css',transferSize:14000,decodedBodySize:58000,duration:20},{name:'bad'}]);
assert(bun95.count===2&&bun95.totalTransfer===314000&&bun95.largest==='app.js'&&bun95.savingsPct===70,'V95 bundle report totals/largest/savings');
assert(bundleReport95([]).count===0&&bundleReport95(null).totalTransfer===0,'V95 bundle empty safe');
const seo95=seoCheck95({title:'t',description:'d',canonical:'c',ogTitle:'a',ogDescription:'b',ogImage:'i',twitterCard:'summary',jsonLd:true,robots:'index,follow',viewport:'w',themeColor:'#000'});
assert(seo95.passed===9&&seo95.total===9,'V95 SEO check complete meta');
assert(seoCheck95({title:'t'}).passed===1&&seoCheck95(null).passed===0,'V95 SEO check partial/invalid');
const san95=sanitizeV95({seed:0,query:'x'.repeat(200),filter:'bogus',auditRuns:-5,lastAuditAt:99999999999999,log:[{ts:1,kind:'audit',text:'ok'},{ts:2,kind:'moon',text:'x'}]});
assert(san95.seed===1&&san95.query.length===80&&san95.filter==='all'&&san95.auditRuns===0,'V95 sanitize clamps');
assert(san95.lastAuditAt===4102444800000&&san95.log.length===1,'V95 sanitize log filter');
assert(sanitizeV95('nope').seed===95&&defaultV95().filter==='all','V95 defaults safe');

// ---- V96: copilot / smart search / timeline / favorites / layouts / shortcuts ----
assert(viewList96().length===60&&viewList96().includes('copilot')&&viewList96().includes('studio')&&viewList96().includes('trust')&&viewList96().includes('launch')&&new Set(viewList96()).size===60,'V99 view list 51 unique incl copilot+studio+trust+launch');
assert(layoutPreset96('focus').sidebar==='hidden'&&layoutPreset96('trader').density==='compact'&&layoutPreset96('bogus').id==='classic','V96 layout presets + invalid fallback');
assert(toggleFavorite96(['dashboard'],'trade').join()==='dashboard,trade','V96 pin favorite');
assert(toggleFavorite96(['dashboard','trade'],'trade').join()==='dashboard','V96 unpin favorite');
assert(toggleFavorite96(['dashboard'],'bogus').join()==='dashboard'&&toggleFavorite96(viewList96().slice(0,8),'settings').length===8,'V96 favorites invalid + cap 8');
const rec96=recentViews96([{view:'trade',ts:1},{view:'bots',ts:2}],'trade',99);
assert(rec96[0].view==='trade'&&rec96[0].ts===99&&rec96.length===2,'V96 recent views dedupe newest first');
assert(recentViews96(rec96,'bogus',100).length===2,'V96 recent invalid view ignored');
const lay96=saveLayout96([{id:'a',name:'Desk',view:'trade',layout:'trader',density:'compact',ts:1}],{id:'b',name:'desk',view:'bots',layout:'focus',density:'comfortable',ts:2});
assert(lay96.length===1&&lay96[0].view==='bots'&&lay96[0].layout==='focus','V96 saved layout dedupe by name');
assert(saveLayout96(lay96,{name:'  '}).length===1,'V96 saved layout blank name ignored');
const idx96=buildSearchIndex96({views:[{id:'trade',label:'Smart Trade'},{id:'bots',label:'Bots / Robot'}],coins:[{s:'BTCUSDT',short:'BTC',name:'Bitcoin',price:90000}],trades:[{side:'BUY',symbol:'BTCUSDT',amount:100}],news:[{title:'Bitcoin rallies',source:'CoinDesk'}],alerts:[{symbol:'ETHUSDT',condition:'above',price:3000}],strategies:[{name:'RSI dip',symbol:'SOLUSDT'}],nfts:[7]});
assert(idx96.length===8&&idx96.some(x=>x.kind==='nfts'&&x.title.includes('#7')),'V96 search index builds all kinds');
const hit96=smartSearch96('bitcoin',idx96,'all',10);
assert(hit96.length>=2&&hit96[0].kind==='coins','V96 smart search ranks coin first');
assert(smartSearch96('robot',idx96,'views',10).length===1&&smartSearch96('robot',idx96,'coins',10).length===0,'V96 smart search scope filter');
assert(smartSearch96('zzzznope',idx96,'all',10).length===0&&smartSearch96('',idx96,'all',3).length===3,'V96 smart search no-match + empty cap');
const tl96=activityTimeline96([{ts:10,kind:'trade',title:'BUY BTC',view:'journal'},{ts:30,kind:'robot',title:'Robot',view:'bots'},{ts:30,kind:'robot',title:'Robot',view:'bots'},{ts:20,kind:'news',title:'Headline',view:'bogus'}],'all',10);
assert(tl96.length===3&&tl96[0].kind==='robot'&&tl96[2].kind==='trade'&&tl96[1].view==='dashboard','V96 timeline sort dedupe invalid view');
assert(activityTimeline96(tl96,'trade',10).length===1&&activityTimeline96(null,'all',10).length===0,'V96 timeline filter + empty safe');
const cat96=shortcutCatalog96(shortcutMap());
assert(cat96.some(x=>x.keys==='Alt+5'&&x.view==='copilot')&&cat96.some(x=>x.keys.includes('Ctrl+K'))&&cat96.some(x=>x.keys==='?'),'V96 shortcut catalog copilot/palette/help');
assert(shortcutMap()['Alt+5']==='copilot'&&lazyPlan81('copilot',[]).run.join()==='v96','V96 Alt+5 + lazy plan');
const ctx96={prices:{BTCUSDT:90000},changes:{BTCUSDT:2.5},portfolioValue:10500,cash:9000,openPositions:1,robot:{on:true,amount:100,stopLoss:2,takeProfit:4,leverage:1},risk:{riskPct:1,maxDailyLoss:200,maxDailyLossEnabled:true},qexPoints:42,layout:'trader',views:[{id:'trade',label:'Smart Trade'},{id:'marketplace',label:'Marketplace'}]};
assert(copilotReply96('How is BTC doing?',ctx96).text.includes('90,000'),'V96 copilot BTC price');
assert(copilotReply96('Open Marketplace',ctx96).view==='marketplace','V96 copilot open view intent');
assert(copilotReply96('My portfolio',ctx96).text.includes('10,500'),'V96 copilot portfolio');
assert(copilotReply96('Robot status',ctx96).view==='bots'&&copilotReply96('Show shortcuts',ctx96).view==='copilot','V96 copilot robot + shortcuts intents');
assert(copilotReply96('BTC price?',ctx96).text.includes('BTC'),'V113 copilot BTC question');
assert(copilotReply96('zzzz',ctx96).view===null&&copilotReply96('help',ctx96).chips.length>=3,'V96 copilot fallback + chips');
const san96=sanitizeV96({seed:0,copilotOpen:true,copilotLog:[{ts:1,role:'user',text:'hi'},{ts:2,role:'hacker',text:'x'}],favorites:['trade','trade','bogus','bots'],layout:'focus',density:'compact',layouts:[{id:'a',name:'Desk',view:'trade',layout:'trader',density:'compact',ts:1},{id:'b',name:'desk',view:'bots',layout:'classic',density:'comfortable',ts:2}],recent:[{view:'trade',ts:5},{view:'bogus',ts:6}],searchQuery:'btc',searchScope:'coins',timelineFilter:'robot',shortcutsSeen:true,log:[{ts:1,kind:'layout',text:'ok'},{ts:2,kind:'moon',text:'x'}]});
assert(san96.seed===1&&san96.copilotOpen===true&&san96.copilotLog.length===1,'V96 sanitize copilot log');
assert(san96.favorites.join()==='trade,bots'&&san96.layout==='focus'&&san96.density==='compact','V96 sanitize favorites/layout/density');
assert(san96.layouts.length===1&&san96.recent.length===1&&san96.searchScope==='coins'&&san96.timelineFilter==='robot'&&san96.log.length===1,'V96 sanitize layouts/recent/search/timeline/log');
assert(sanitizeV96('nope').seed===96&&defaultV96().favorites.length===3&&sanitizeV96({layout:'bogus',density:'wide'}).layout==='classic','V96 defaults safe');



// ---- V97 studio: TV / presentation / screenshot / embed / API playground / docs ----
assert(tvRotation97(['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','DOGEUSDT','SHIBUSDT'],'BTCUSDT',1)==='ETHUSDT'&&tvRotation97(['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','DOGEUSDT','SHIBUSDT'],'SHIBUSDT',1)==='BTCUSDT','V97 TV rotation wraps forward');
assert(tvRotation97(['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','DOGEUSDT','SHIBUSDT'],'BTCUSDT',-1)==='SHIBUSDT'&&tvRotation97([],'NOPE',1)==='BTCUSDT','V97 TV rotation backward + invalid safe');
assert(tvLayout97('quad').panels===4&&tvLayout97('bogus').panels===1,'V97 TV layouts');
assert(presentationNext97(0,4,-1)===3&&presentationNext97(3,4,1)===0&&presentationNext97(0,0,1)===0,'V97 presentation wrap');
const ctx97={prices:{BTCUSDT:90000,ETHUSDT:3000},changes:{BTCUSDT:2.5,ETHUSDT:-1,SOLUSDT:5},selected:'BTCUSDT',signal:'BUY BIAS',confidence:72,portfolioValue:10500,cash:4000,openPositions:2,robotOn:true,maxPositions:1,cooldownMin:15,trades:9,closedTrades:4,winRate:75,qexPoints:320,riskPct:1,stopDistancePct:2,maxDailyLoss:200,fearGreed:61,symbol:'ETHUSDT'};
const slides97=presentationSlides97('market',ctx97);
assert(slides97.length===4&&slides97[0].title.includes('BTC')&&slides97[0].bullets.join(' ').includes('90,000'),'V97 market deck from live ctx');
assert(presentationSlides97('portfolio',ctx97)[0].bullets.join(' ').includes('10,500')&&presentationSlides97('risk',ctx97)[3].bullets.join(' ').includes('No real exchange orders'),'V97 portfolio + risk decks');
assert(presentationSlides97('bogus',null).length===4,'V97 deck invalid safe');
const shot97=screenshotModel97(ctx97,{theme:'green',showBalance:false});
assert(shot97.theme==='green'&&shot97.lines.join(' ').includes('••••••')&&!shot97.lines.join(' ').includes('10,500'),'V97 screenshot hides balance');
assert(screenshotModel97(ctx97,{theme:'bogus',showBalance:true}).lines.join(' ').includes('10,500'),'V97 screenshot shows balance + theme fallback');
assert(embedUrl97({type:'chart',symbol:'ETHUSDT',theme:'light'})==='https://quant-extreme.pages.dev/#view=trade&embed=chart&symbol=ETHUSDT&theme=light','V97 embed url');
const embed97=embedCode97({type:'ticker',symbol:'HACK',width:99999,height:10,theme:'dark'});
assert(embed97.startsWith('<iframe src="https://quant-extreme.pages.dev/#view=market&embed=ticker&symbol=BTCUSDT')&&embed97.includes('width="1600"')&&embed97.includes('height="180"'),'V97 embed code clamps + symbol fallback');
assert(apiEndpoints97().length===6&&apiEndpoints97()[0].path==='/health','V97 API endpoint catalog');
const api97=apiPlayground97('prices',ctx97);
assert(api97.status===200&&api97.simulated===true&&api97.body.price===3000&&api97.symbol==='ETHUSDT','V97 API playground prices simulated');
assert(apiPlayground97('health',ctx97).body.version==='V100'&&apiPlayground97('bogus',ctx97).endpoint==='health','V97 API health + fallback');
assert(apiPlayground97('qex',ctx97).body.note.includes('not a real token')&&apiPlayground97('portfolio',ctx97).authRequired===true,'V97 API qex note + auth flag');
assert(developerDocs97().length===6&&developerDocs97('embeds').title==='Embed widgets'&&developerDocs97('bogus').id==='getting-started','V97 developer docs sections');
assert(docsSearch97('otp').some(d=>d.id==='auth')&&docsSearch97('').length===6&&docsSearch97('zzzznope').length===0,'V97 docs search');
const san97=sanitizeV97({seed:0,tvSymbol:'ETHUSDT',tvInterval:'9x',tvLayout:'quad',tvRotateSec:999,tvAutoRotate:true,deck:'risk',slideIndex:99,shotTheme:'light',shotShowBalance:false,embedType:'chart',embedSymbol:'SOLUSDT',embedWidth:10,embedHeight:99999,apiEndpoint:'signal',apiSymbol:'BNBUSDT',apiLog:[{ts:1,endpoint:'health',symbol:'BTCUSDT',status:200},{ts:2,endpoint:'hack',status:200}],docsSection:'safety',docsQuery:'x'.repeat(200),log:[{ts:1,kind:'tv',text:'ok'},{ts:2,kind:'moon',text:'x'}]});
assert(san97.seed===1&&san97.tvSymbol==='ETHUSDT'&&san97.tvInterval==='1h'&&san97.tvLayout==='quad'&&san97.tvRotateSec===120,'V97 sanitize TV');
assert(san97.deck==='risk'&&san97.slideIndex===20&&san97.shotShowBalance===false&&san97.embedWidth===280&&san97.embedHeight===1200,'V97 sanitize deck/screenshot/embed clamps');
assert(san97.apiLog.length===1&&san97.docsSection==='safety'&&san97.docsQuery.length===80&&san97.log.length===1,'V97 sanitize api log/docs/log');
assert(sanitizeV97('nope').seed===97&&defaultV97().tvSymbol==='BTCUSDT'&&sanitizeV97({}).shotShowBalance===true,'V97 defaults safe');
assert(shortcutMap()['Alt+6']==='studio'&&lazyPlan81('studio',[]).run.join()==='v97'&&viewList96().includes('studio'),'V97 Alt+6 + lazy plan + favorites view');
assert(changelog95()[15].v==='V119'&&changelog95()[16].v==='V118','V99 changelog newest first');

// ---- V98 trust center: security audit / privacy / terms / consent / deletion sim / status ----
const audit98=securityAudit98({https:true,consentChoice:'essential-only',termsAccepted:true});
assert(audit98.checks.length===12&&audit98.failed===0&&audit98.warned===1&&audit98.score===97&&audit98.grade==='A','V98 audit strong session scores 97 (session-storage warn)');
assert(audit98.checks.find(x=>x.id==='session').status==='warn'&&audit98.scope.includes('not a penetration test'),'V98 audit honest session finding + scope');
const auditBad98=securityAudit98({https:false,secretsInFrontend:true,realOrders:true,consentChoice:'unset',termsAccepted:false});
assert(auditBad98.failed>=2&&auditBad98.score<audit98.score&&auditBad98.checks.find(x=>x.id==='secrets').status==='fail','V98 audit fails on secrets/real orders');
assert(securityAudit98(null).checks.length===12,'V98 audit null ctx safe');
assert(privacyCenter98().length===5&&privacyCenter98('never').body.join(' ').includes('No passwords')&&privacyCenter98('bogus').id==='collected','V98 privacy center sections');
assert(terms98().length===6&&terms98('paper-only').body.join(' ').includes('virtual')&&terms98('no-advice').title==='Not financial advice'&&terms98('bogus').id==='paper-only','V98 terms sections');
assert(consentModel98('essential-only').analytics===false&&consentModel98('accept-all').marketing===true&&consentModel98('essential-only').essential===true,'V98 consent essential/accept-all');
assert(consentModel98('custom',{analytics:true}).analytics===true&&consentModel98('custom',{analytics:true}).marketing===false&&consentModel98('bogus').choice==='unset','V98 consent custom + invalid unset');
const delStart98=deletionLifecycle98(null,'start',{confirm:'DELETE',reason:'privacy',now:1735689600000});
assert(delStart98.ok===true&&delStart98.deletion.status==='pending'&&/^SIM-DEL-[A-Z0-9]{4,12}$/.test(delStart98.deletion.id)&&delStart98.deletion.simulated===true,'V98 deletion sim start + id');
assert(deletionLifecycle98(null,'start',{confirm:'yes'}).ok===false,'V98 deletion sim requires DELETE');
assert(deletionLifecycle98(delStart98.deletion,'advance',{}).deletion.status==='scheduled'&&deletionLifecycle98({status:'scheduled',id:delStart98.deletion.id},'advance',{}).deletion.status==='completed-simulated','V98 deletion sim advance lifecycle');
assert(deletionLifecycle98(delStart98.deletion,'cancel',{}).deletion.status==='cancelled'&&deletionLifecycle98(null,'advance',{}).ok===false,'V98 deletion sim cancel + invalid advance');
const status98=statusModel98({online:true,wsStatus:'live',pricesLive:8,worker:'operational',cmcLoaded:true});
assert(status98.overall==='operational'&&status98.services.length===5&&status98.note.includes('no invented uptime'),'V98 status operational from live signals');
assert(statusModel98({online:true,wsStatus:'live',pricesLive:8,worker:'unknown'}).overall==='unknown','V98 status unknown until worker checked');
assert(statusModel98({online:false,wsStatus:'closed',pricesLive:0,worker:'degraded'}).overall==='degraded','V98 status degraded offline/worker');
const san98=sanitizeV98({seed:0,auditRuns:3,lastAuditScore:999,privacySection:'never',termsSection:'no-advice',termsAccepted:true,termsVersion:'v98',consent:{essential:false,analytics:true,marketing:false,choice:'custom',ts:5},deletion:{status:'pending',id:'SIM-DEL-ABC123',reason:'privacy',requestedAt:9,simulated:false},statusChecks:[{ts:1,overall:'operational',worker:'operational'},{ts:2,overall:'moon',worker:'x'}],log:[{ts:1,kind:'audit',text:'ok'},{ts:2,kind:'moon',text:'x'}]});
assert(san98.seed===1&&san98.lastAuditScore===100&&san98.privacySection==='never'&&san98.termsAccepted===true,'V98 sanitize audit/privacy/terms');
assert(san98.consent.essential===true&&san98.consent.analytics===true&&san98.consent.choice==='custom','V98 sanitize consent essential forced on');
assert(san98.deletion.status==='pending'&&san98.deletion.simulated===true&&san98.statusChecks.length===1&&san98.log.length===1,'V98 sanitize deletion simulated + logs');
assert(sanitizeV98('nope').seed===98&&defaultV98().consent.choice==='unset'&&sanitizeV98({deletion:{id:'HACK'}}).deletion.id==='','V98 defaults + bad deletion id dropped');
assert(shortcutMap()['Alt+7']==='trust'&&lazyPlan81('trust',[]).run.join()==='v98'&&viewList96().includes('trust'),'V98 Alt+7 + lazy plan + favorites view');


// ---- V99 launch kit: checklist / marketing / share cards / press kit / onboarding tour / feedback sim ----
const check99=launchChecklist99([]);
assert(check99.total===16&&check99.done===0&&check99.pct===0&&check99.ready===false&&check99.cats.length===4,'V99 checklist empty 16 items 4 cats');
const checkHalf99=launchChecklist99(['health','login','audit','bogus','health']);
assert(checkHalf99.done===3&&checkHalf99.pct===19&&checkHalf99.cats.find(c=>c.cat==='Product').done===2,'V99 checklist dedupe/invalid + category counts');
const checkAll99=launchChecklist99(launchChecklistItems99().map(i=>i.id));
assert(checkAll99.ready===true&&checkAll99.pct===100&&checkAll99.verdict.includes('Ready'),'V99 checklist all done ready');
assert(launchChecklist99(null).done===0&&launchChecklist99('nope').total===16,'V99 checklist invalid safe');
const kit99=marketingKit99({views:48});
assert(kit99.taglines.length===3&&kit99.hashtags.length===5&&kit99.posts.x.includes('quant-extreme.pages.dev'),'V99 marketing taglines/hashtags/x post');
assert(kit99.posts.telegram.includes('48 views')&&kit99.posts.whatsapp.includes('virtual money'),'V99 marketing telegram/whatsapp honest wording');
assert(kit99.posts.x.toLowerCase().includes('paper')&&!kit99.posts.x.toLowerCase().includes('guaranteed')&&kit99.rules.some(r=>r.includes('Never promise profit')),'V99 marketing no profit promises');
assert(marketingKit99(null).posts.x.length>50,'V99 marketing null ctx safe');
const card99=socialShareCard99({portfolioValue:11000,cash:4000,openPositions:2},'portfolio');
assert(card99.title==='My paper portfolio'&&card99.subtitle.includes('11,000')&&card99.subtitle.includes('+10%'),'V99 share card portfolio stats');
assert(card99.shareText.includes('virtual money only')&&card99.paperOnly===true&&card99.bullets.join(' ').includes('2 open'),'V99 share card text paper-only');
assert(socialShareCard99({nftCount:3},'nft').bullets.join(' ').includes('3 in my')&&socialShareCard99({},'bogus').template==='launch','V99 share card nft + invalid template');
assert(socialShareCard99({robotOn:true},'robot').bullets[0]==='Robot running','V99 share card robot state');
assert(pressKit99().length===5&&pressKit99('facts').body.join(' ').includes('Views: 60')&&pressKit99('bogus').id==='boilerplate','V99 press kit sections');
assert(pressKit99('safety').body.join(' ').includes('hard boundary')&&pressKit99('faq').body.join(' ').includes('simulated orders'),'V99 press kit safety + faq');
const tour99=onboardingTour99(0);
assert(tour99.total===8&&tour99.current.view==='dashboard'&&tour99.isFirst===true&&tour99.pct===13,'V99 tour first step');
assert(onboardingTour99(7).isLast===true&&onboardingTour99(7).current.view==='trust'&&onboardingTour99(99).index===7&&onboardingTour99(-3).index===0,'V99 tour last + clamp');
assert(new Set(tour99.steps.map(s=>s.view)).size===8,'V99 tour views unique');
const fb99=feedback99({category:'bug',rating:4,message:'Robot button is hard to find'},1735689600000);
assert(fb99.ok===true&&/^SIM-FB-[A-Z0-9]{4,12}$/.test(fb99.entry.id)&&fb99.entry.simulated===true&&fb99.note.includes('sends nothing'),'V99 feedback simulated entry');
assert(feedback99({message:'x'}).ok===false&&feedback99(null).ok===false,'V99 feedback too short rejected');
assert(feedback99({category:'moon',rating:99,message:'Great terminal'}).entry.category==='other'&&feedback99({rating:99,message:'Great terminal'}).entry.rating===5,'V99 feedback category/rating clamp');
const fbSum99=feedbackSummary99([fb99.entry,{category:'bug',rating:2},{category:'praise',rating:5}]);
assert(fbSum99.count===3&&fbSum99.avgRating===3.7&&fbSum99.byCat.bug===2&&feedbackSummary99(null).count===0,'V99 feedback summary avg/categories');
const san99=sanitizeV99({seed:0,checklistDone:['health','bogus','health','audit'],marketingChannel:'telegram',shareTemplate:'nft',pressSection:'facts',tourStep:99,tourDone:true,feedback:[fb99.entry,{category:'moon',message:'x'}],log:[{ts:1,kind:'tour',text:'ok'},{ts:2,kind:'moon',text:'x'}]});
assert(san99.seed===1&&san99.checklistDone.join()==='health,audit'&&san99.marketingChannel==='telegram'&&san99.shareTemplate==='nft','V99 sanitize checklist/channel/template');
assert(san99.pressSection==='facts'&&san99.tourStep===7&&san99.tourDone===true&&san99.feedback.length===1&&san99.feedback[0].simulated===true&&san99.log.length===1,'V99 sanitize press/tour/feedback/log');
assert(sanitizeV99('nope').seed===99&&defaultV99().marketingChannel==='x'&&sanitizeV99({feedback:[{category:'bug',id:'HACK',message:'hi there'}]}).feedback[0].id==='SIM-FB-0000','V99 defaults + bad feedback id dropped');
assert(shortcutMap()['Alt+8']==='launch'&&lazyPlan81('launch',[]).run.join()==='v99'&&viewList96().includes('launch'),'V99 Alt+8 + lazy plan + favorites view');


// ---- V100 grand finale: celebration / feature index / final QA / deployment guide / maintenance / V101+ roadmap ----
const cel100=celebrationStats100({portfolioValue:11000,trades:12,closedTrades:8,wins:6,qexPoints:320,nftOwned:3,openPositions:1,robotOn:true});
assert(cel100.version==='V100'&&cel100.views===49&&cel100.coins===8&&cel100.languages===5&&cel100.nftSupply===777,'V100 celebration headline stats');
assert(cel100.pnlPct===10&&cel100.winRate===75&&cel100.qexPoints===320&&cel100.nftOwned===3&&cel100.paperOnly===true&&cel100.realMoneyAtRisk===0,'V100 celebration user stats paper-only');
assert(cel100.milestones.length===7&&cel100.milestones[0].v==='V26'&&cel100.milestones[6].v==='V100','V100 milestones V26 to V100');
assert(celebrationStats100(null).portfolioValue===10000&&celebrationStats100(null).winRate===null,'V100 celebration null ctx safe');
const idx100=featureIndex100('','all');
assert(idx100.total===60&&idx100.shown===60&&Object.values(idx100.cats).reduce((a,b)=>a+b,0)===60,'V100 feature index totals 60');
assert(new Set(idx100.features.map(f=>f.view)).size===60&&idx100.features.every(f=>viewList96().includes(f.view)),'V100 feature views unique and valid');
assert(featureIndex100('robot','all').features.some(f=>f.view==='bots')&&featureIndex100('robot','all').shown<52,'V100 feature search robot');
assert(featureIndex100('','AI').features.every(f=>f.cat==='AI')&&featureIndex100('','AI').shown===idx100.cats.AI,'V100 feature category filter');
assert(featureIndex100('zzzznope','all').shown===0&&featureIndex100(null,'moon').cat==='all','V100 feature no-match + invalid cat safe');
const qa100=qaReport100([]);
assert(qa100.total===15&&qa100.done===0&&qa100.pct===0&&qa100.automated.total===5&&qa100.manual.total===10&&qa100.ready===false,'V100 QA empty 15 checks split');
const qaHalf100=qaReport100(['syntax','robot-tests','otp-tests','id-audit','leaderboard-leak','bogus','syntax']);
assert(qaHalf100.done===5&&qaHalf100.automated.done===5&&qaHalf100.pct===33,'V100 QA automated done dedupe/invalid');
const qaAll100=qaReport100(qaItems100().map(i=>i.id));
assert(qaAll100.ready===true&&qaAll100.pct===100&&qaAll100.verdict.includes('accepted'),'V100 QA all verified accepted');
assert(qaReport100(null).done===0&&qaReportMarkdown100(['syntax'],1735689600000).includes('Final QA report')&&qaReportMarkdown100([],1735689600000).includes('2025-01-01'),'V100 QA markdown + date');
assert(deploymentGuide100().length===5&&deploymentGuide100('worker').body.join(' ').includes('GitHub API'),'V100 deployment guide sections');
assert(deploymentGuide100('verify').body.join(' ').includes('"version":"V100"')&&deploymentGuide100('bogus').id==='frontend','V100 deployment verify health + fallback');
assert(deploymentGuide100('secrets').body.join(' ').includes('never in code')&&deploymentGuide100('rollback').body.join(' ').includes('KV'),'V100 deployment secrets + rollback');
const plan100=maintenancePlan100();
assert(plan100.phases.length===4&&plan100.phases[0].cadence==='Daily'&&plan100.incidents.length===5&&plan100.rule.includes('Paper only'),'V100 maintenance cadences + incidents');
const fut100=futureRoadmap100();
assert(fut100.phases.length===12&&fut100.phases[0].v==='V101'&&fut100.guardrails.some(g=>g.includes('hard boundary')),'V100 future roadmap V101+ guardrails');
const pack100=finalePackMarkdown100({portfolioValue:10000},['syntax'],1735689600000);
assert(pack100.includes('Finale pack')&&pack100.includes('Deployment guide')&&pack100.includes('Maintenance plan')&&pack100.includes('V101')&&pack100.includes('Paper mode only'),'V100 finale pack markdown complete');
const san100=sanitizeV100({seed:0,featureQuery:'x'.repeat(200),featureCat:'AI',guideSection:'worker',qaDone:['syntax','bogus','syntax','health'],celebratedAt:123,log:[{ts:1,kind:'qa',text:'ok'},{ts:2,kind:'moon',text:'x'}]});
assert(san100.seed===1&&san100.featureQuery.length===80&&san100.featureCat==='AI'&&san100.guideSection==='worker','V100 sanitize search/cat/guide');
assert(san100.qaDone.join()==='syntax,health'&&san100.celebratedAt===123&&san100.log.length===1,'V100 sanitize QA dedupe/celebration/log');
assert(sanitizeV100('nope').seed===100&&defaultV100().guideSection==='frontend'&&sanitizeV100({featureCat:'moon',guideSection:'moon'}).featureCat==='all','V100 defaults safe');
assert(shortcutMap()['Alt+.']==='finale'&&lazyPlan81('finale',[]).run.join()==='v100'&&viewList96().includes('finale')&&viewList96().length===60,'V100 Alt+. + lazy plan + 49 views');



// ---- V101 research lab: notebook / hypothesis tester / experiments / data quality / seeds / report ----
assert(defaultV101().seed===101&&defaultV101().notes.length===0&&sanitizeV101('nope').reportTitle==='Paper research report','V101 defaults safe');
const seqA101=seedSequence101(42,8),seqB101=seedSequence101(42,8);
assert(seqA101.join()===seqB101.join()&&seqA101.every(x=>x>=0&&x<1),'V101 seed sequence deterministic in [0,1)');
assert(seedSequence101(43,8).join()!==seqA101.join()&&seedFingerprint101(42)===seedFingerprint101(42)&&seedFingerprint101(42)!==seedFingerprint101(43)&&/^[0-9a-f]{8}$/.test(seedFingerprint101(42)),'V101 seed fingerprint stable + seed-sensitive');
const r101=rng101(7);const draws101=[r101(),r101(),r101()];
assert(draws101.map(x=>round101(x,6)).join()===seedSequence101(7,3).join(),'V101 rng matches seed sequence');
const notes101=[{id:'a',ts:100,title:'BTC RSI study',body:'oversold bounce?',tags:['btc','rsi'],pinned:false},{id:'b',ts:200,title:'ETH momentum',body:'trend day',tags:['eth'],pinned:true},{id:'c',ts:300,title:'BTC volume',body:'spike',tags:['btc'],pinned:false}];
assert(noteSearch101(notes101,'','').map(n=>n.id).join()==='b,c,a','V101 notes pinned first then newest');
assert(noteSearch101(notes101,'rsi','').length===1&&noteSearch101(notes101,'','btc').length===2&&noteSearch101(notes101,'zzzz','').length===0,'V101 note search + tag filter');
const up101=Array.from({length:200},(_,i)=>100+i*0.5);
assert(hypothesisMetric101(up101,100,'momentum')>0&&hypothesisMetric101(up101,100,'rsi')===100,'V101 metrics on uptrend momentum>0 rsi=100');
assert(hypothesisMetric101(up101,10,'rsi')===null&&hypothesisMetric101(null,100,'rsi')===null,'V101 metric guards short/null');
const dip101=[];let px101=100;for(let i=0;i<300;i++){px101*= (i%40<20?0.995:1.008);dip101.push(px101)}
const hyp101=hypothesisTest101(dip101,{metric:'rsi',op:'<',threshold:45,horizon:10,direction:'long'});
assert(hyp101.samples>=5&&hyp101.hitRate>=0&&hyp101.hitRate<=100&&['supported','refuted','inconclusive'].includes(hyp101.verdict),'V101 hypothesis test samples/verdict on dip series');
const hypUp101=hypothesisTest101(up101,{metric:'momentum',op:'>',threshold:0,horizon:5,direction:'long'});
assert(hypUp101.verdict==='supported'&&hypUp101.hitRate===100&&hypUp101.avgFwd>0,'V101 momentum hypothesis supported on clean uptrend');
const hypShort101=hypothesisTest101(up101,{metric:'momentum',op:'>',threshold:0,horizon:5,direction:'short'});
assert(hypShort101.verdict==='refuted'&&hypShort101.hitRate===0,'V101 short hypothesis refuted on uptrend');
assert(hypothesisTest101([1,2,3],{metric:'rsi',op:'<',threshold:30,horizon:10}).verdict==='insufficient','V101 hypothesis insufficient data');
const exps101=[{id:'e1',name:'A',status:'done',metricName:'sharpe',metricValue:1.2,seed:1},{id:'e2',name:'B',status:'done',metricName:'sharpe',metricValue:2.5,seed:2},{id:'e3',name:'C',status:'running',metricName:'sharpe',metricValue:null,seed:3},{id:'e4',name:'D',status:'planned',metricName:'sharpe',metricValue:null,seed:4}];
const rank101=experimentRank101(exps101);
assert(rank101.total===4&&rank101.done===2&&rank101.running===1&&rank101.best.id==='e2'&&rank101.rankById.e2===1&&rank101.rankById.e1===2,'V101 experiment ranking best + ranks');
assert(experimentRank101([]).best===null&&experimentRank101(null).total===0,'V101 experiment rank empty safe');
const clean101=Array.from({length:100},(_,i)=>({t:1700000000000+i*3600000,o:100+i*0.1,h:101+i*0.1,l:99+i*0.1,c:100.5+i*0.1,v:10}));
const dqClean101=dataQuality101(clean101);
assert(dqClean101.score===100&&dqClean101.grade==='A'&&dqClean101.issues.length===0,'V101 data quality clean series 100/A');
const dirty101=clean101.slice(0,60).map(x=>({...x}));
dirty101[5]={...dirty101[5],t:dirty101[4].t};dirty101[10]={...dirty101[10],h:1};dirty101[15]={...dirty101[15],v:0};dirty101[20]={t:dirty101[20].t,o:-5,h:1,l:1,c:1,v:1};
const dqDirty101=dataQuality101(dirty101);
assert(dqDirty101.score<100&&dqDirty101.issues.some(i=>i.kind==='duplicate-time')&&dqDirty101.issues.some(i=>i.kind==='ohlc-inconsistent')&&dqDirty101.issues.some(i=>i.kind==='zero-volume')&&dqDirty101.issues.some(i=>i.kind==='invalid'),'V101 data quality flags dupe/ohlc/zero-vol/invalid');
assert(dataQuality101([]).grade==='F'&&dataQuality101(null).rows===0,'V101 data quality empty safe');
const san101=sanitizeV101({seed:0,notes:[{id:'n<1>',ts:5,title:'T'.repeat(300),body:'B',tags:['a','a','b'],pinned:true},'junk'],hypotheses:[{id:'h1',symbol:'MOON',metric:'moon',op:'!=',threshold:99999,horizon:0,direction:'sideways',result:{samples:9,hitRate:150,avgFwd:2,verdict:'moon'}}],experiments:[{id:'e1',name:'X',status:'moon',metricValue:'abc'}],seeds:[{id:'s1',label:'L',seed:-3}],dqLast:{symbol:'MOON',score:150,grade:'Z',issues:[{kind:'gap',count:2,detail:'d'}]},log:[{ts:1,kind:'note',text:'ok'},{ts:2,kind:'moon',text:'no'}]});
assert(san101.seed===1&&san101.notes.length===1&&san101.notes[0].title.length===120&&san101.notes[0].tags.join()==='a,b'&&san101.notes[0].pinned===true,'V101 sanitize notes caps/dedupe');
assert(san101.hypotheses[0].symbol==='BTCUSDT'&&san101.hypotheses[0].metric==='rsi'&&san101.hypotheses[0].op==='<'&&san101.hypotheses[0].threshold===1000&&san101.hypotheses[0].horizon===1&&san101.hypotheses[0].direction==='long','V101 sanitize hypothesis allowlists/clamps');
assert(san101.hypotheses[0].result.hitRate===100&&san101.hypotheses[0].result.verdict==='inconclusive'&&san101.experiments[0].status==='planned'&&san101.experiments[0].metricValue===null,'V101 sanitize result/experiment safe');
assert(san101.seeds[0].seed===1&&san101.dqLast.symbol==='BTCUSDT'&&san101.dqLast.score===100&&san101.dqLast.grade==='F'&&san101.log.length===1,'V101 sanitize seeds/dq/log');
const state101={seed:42,reportTitle:'My study',notes:notes101,hypotheses:[{id:'h1',ts:1,title:'Oversold bounce',symbol:'BTCUSDT',metric:'rsi',op:'<',threshold:30,horizon:10,direction:'long',result:{ts:2,samples:20,hitRate:65,avgFwd:1.5,medianFwd:1.1,verdict:'supported'}}],experiments:exps101,seeds:[{id:'s1',ts:1,label:'btc-study',seed:42}],dqLast:{symbol:'BTCUSDT',ts:3,rows:100,score:96,grade:'A',issues:[]},log:[]};
const stats101=researchStats101(state101);
assert(stats101.notes===3&&stats101.supported===1&&stats101.experimentsDone===2&&stats101.bestExperiment.id==='e2'&&stats101.dqScore===96&&stats101.fingerprint===seedFingerprint101(42),'V101 research stats');
const report101=researchReport101(state101,{symbol:'BTCUSDT',timeframe:'1h'},1735689600000);
assert(report101.includes('# My study')&&report101.includes('Research notebook (3)')&&report101.includes('Oversold bounce')&&report101.includes('supported')&&report101.includes('#1 **B**')&&report101.includes('96/100')&&report101.includes('seed: 42')&&report101.includes('Paper mode only')&&report101.includes('2025-01-01'),'V101 research report markdown complete');
assert(researchReport101(null,null,1735689600000).includes('Not run yet'),'V101 report empty safe');
assert(shortcutMap()['Alt+,']==='research'&&lazyPlan81('research',[]).run.join()==='v101'&&viewList96().includes('research')&&viewList96().length===60,'V101 Alt+, + lazy plan + 50 views');

// ---- V102 verified record: hash chain / proof / certificate / audit / tamper / public profile ----
const trades102=[
 {id:'t2',ts:2000,s:'ETHUSDT',side:'SELL',amount:520,price:2600,pnl:20,source:'robot'},
 {id:'t1',ts:1000,s:'BTCUSDT',side:'BUY',amount:500,price:50000,pnl:null,source:'manual'},
 {id:'t3',ts:3000,s:'BTCUSDT',side:'SELL',amount:480,price:48000,pnl:-20,source:'manual'}];
const chain102=buildChain102(trades102);
assert(chain102.blocks.length===3&&chain102.blocks[0].id==='t1'&&chain102.blocks[0].prev===genesisHash102()&&chain102.blocks[1].prev===chain102.blocks[0].hash&&chain102.head===chain102.blocks[2].hash,'V102 chain chronological + linked + head');
assert(isHash102(chain102.head)&&hash102('quant')===hash102('quant')&&hash102('quant')!==hash102('quanu'),'V102 hash deterministic 16-hex + sensitive');
assert(buildChain102([]).head===genesisHash102()&&verifyChain102([]).ok===true,'V102 empty chain genesis ok');
const ver102=verifyChain102(chain102.blocks);
assert(ver102.ok===true&&ver102.head===chain102.head&&ver102.firstBad===null,'V102 verify intact chain');
const forged102=chain102.blocks.map(b=>({...b}));forged102[1].pnl=9999;
const verForged102=verifyChain102(forged102);
assert(verForged102.ok===false&&verForged102.firstBad===2&&verForged102.reason.includes('edited'),'V102 edited block detected at seq 2');
const stats102=chainStats102(trades102,10000);
assert(stats102.totalTrades===3&&stats102.closed===2&&stats102.wins===1&&stats102.winRate===50&&stats102.realized===0&&stats102.best===20&&stats102.worst===-20&&stats102.symbols===2,'V102 chain stats closed/win/realized');
assert(chainStats102([],11250).totalPnlPct===12.5&&chainStats102(null,undefined).closed===0,'V102 stats empty/value safe');
const anchor102=makeAnchor102(chain102.blocks,4000);
assert(anchor102.head===chain102.head&&anchor102.blocks===3&&anchor102.hashes.length===3,'V102 anchor head/blocks/hashes');
assert(tamperCheck102(chain102.blocks,anchor102).status==='ok','V102 tamper ok vs anchor');
assert(tamperCheck102(chain102.blocks,null).status==='no-anchor','V102 tamper no-anchor honest');
const chainExt102=buildChain102([...trades102,{id:'t4',ts:4000,s:'SOLUSDT',side:'BUY',amount:100,price:100,pnl:null,source:'robot'}]);
assert(tamperCheck102(chainExt102.blocks,anchor102).status==='extended','V102 tamper extended prefix intact');
assert(tamperCheck102(chain102.blocks.slice(0,2),anchor102).status==='missing-blocks','V102 tamper missing blocks');
const rebuilt102=buildChain102(trades102.map(x=>x.id==='t2'?{...x,pnl:5000}:x));
assert(tamperCheck102(rebuilt102.blocks,anchor102).status==='mismatch'&&tamperCheck102(rebuilt102.blocks,anchor102).firstBad===2,'V102 rebuilt-from-edited history mismatch at seq 2');
assert(tamperCheck102(forged102,anchor102).status==='broken','V102 tamper broken internal chain');
const proofObj102=proof102(trades102,{username:'mohamed',value:10000},1735689600000);
assert(proofObj102.kind==='paper-trade-proof'&&proofObj102.paperOnly===true&&proofObj102.head===chain102.head&&proofObj102.note.includes('not a blockchain'),'V102 proof object paper-only + honest note');
assert(verifyProof102(proofObj102).ok===true&&verifyProof102(JSON.stringify(proofObj102)).ok===true,'V102 proof verifies object + JSON string');
const proofBad102=JSON.parse(JSON.stringify(proofObj102));proofBad102.blocks[1].pnl=7777;
assert(verifyProof102(proofBad102).ok===false,'V102 edited proof fails verification');
const proofStatsBad102=JSON.parse(JSON.stringify(proofObj102));proofStatsBad102.stats.realized=9999;
assert(verifyProof102(proofStatsBad102).ok===false&&verifyProof102('not json').ok===false&&verifyProof102({kind:'x'}).ok===false,'V102 proof stats/kind/json guards');
const proofMd102=proofMarkdown102(proofObj102);
assert(proofMd102.includes('Paper trade proof')&&proofMd102.includes(chain102.head)&&proofMd102.includes('How to verify')&&proofMd102.includes('2025-01-01'),'V102 proof markdown complete');
const certA102=certificate102({closed:25,winRate:60,realized:1200,totalPnlPct:12,value:11200},'mohamed',chain102.head,1735689600000);
assert(certA102.grade==='A'&&certA102.id.startsWith('CERT-')&&certA102.paperOnly===true&&certA102.label.includes('not a credential'),'V102 certificate grade A + simulated label');
assert(certificate102(chainStats102([],10000),'',chain102.head,1).grade==='F'&&certificate102(stats102,'mohamed',chain102.head,1).grade==='D','V102 certificate grades F/D');
assert(certMarkdown102(certA102).includes('Paper Performance Certificate')&&certMarkdown102(certA102).includes(certA102.id),'V102 certificate markdown');
const audit102=[{ts:3,kind:'proof',text:'Exported proof',head:chain102.head},{ts:2,kind:'anchor',text:'Anchored',head:chain102.head},{ts:1,kind:'proof',text:'Copied summary',head:''}];
assert(auditFilter102(audit102,'proof','').length===2&&auditFilter102(audit102,'all','anchored')[0].kind==='anchor'&&auditFilter102(audit102,'all','')[0].ts===3,'V102 audit filter/search/newest-first');
const prof102=publicProfile102({profile:{displayName:'Mohamed Q',bio:'paper quant',visible:true,showStats:true,showChain:true,showCerts:true}},'mohamed',stats102,chain102.head,2);
assert(prof102.simulated===true&&prof102.handle==='mohamed'&&prof102.url.includes('simulated')&&prof102.stats.closed===2&&prof102.headShort.startsWith(chain102.head.slice(0,12))&&prof102.shareText.includes('paper trading only'),'V102 public profile simulated model + share text');
const profHidden102=publicProfile102({profile:{visible:false,showStats:false,showChain:false,showCerts:false}},'bad handle!',stats102,chain102.head,2);
assert(profHidden102.visible===false&&profHidden102.stats===null&&profHidden102.headShort===null&&profHidden102.certs===null&&profHidden102.handle==='badhandle','V102 public profile hidden toggles + handle sanitize');
const san102=sanitizeV102({anchor:{head:'zzzz',blocks:5,ts:1,hashes:[chain102.head,'nope']},certs:[{id:'CERT-<x>',grade:'Z',head:'bad',closed:-1,winRate:150}],audit:[{ts:1,kind:'proof',text:'ok',head:chain102.head},{ts:2,kind:'moon',text:'no'}],lastCheck:{ts:3,status:'moon',detail:'d'},profile:{displayName:'N'.repeat(100),visible:'yes',showStats:false}});
assert(san102.anchor===null&&san102.certs[0].grade==='F'&&san102.certs[0].winRate===100&&san102.audit.length===1&&san102.lastCheck.status==='no-anchor','V102 sanitize anchor/cert/audit/check');
assert(san102.profile.displayName.length===60&&san102.profile.visible===false&&san102.profile.showStats===false&&sanitizeV102('nope').anchor===null,'V102 sanitize profile + non-object safe');
assert(shortcutMap()['Alt+/']==='verified'&&lazyPlan81('verified',[]).run.join()==='v102'&&viewList96().includes('verified')&&viewList96().length===60,'V102 Alt+/ + lazy plan + 51 views');
assert(changelog95()[32].v==='V102'&&featureIndex100('verified','all').features.some(f=>f.view==='verified'),'V102 changelog + feature index');


// ---- V103 product polish: onboarding / empty states / skeletons / toasts / confirm / undo ----
const steps103=onboardingSteps103();
assert(steps103.length===5&&steps103[0].id==='welcome'&&steps103[4].id==='finish'&&steps103[1].choices.length===4,'V103 onboarding 5 steps + choices');
assert(onboardingProgress103({step:0}).pct===20&&onboardingProgress103({step:4}).isLast===true&&onboardingProgress103({step:99}).step===4,'V103 onboarding progress clamp');
let ob103=defaultV103().onboarding;
ob103=onboardingTransition103(ob103,'next',1000);ob103=onboardingTransition103(ob103,'next',1000);
assert(ob103.step===2,'V103 onboarding next x2');
ob103=onboardingTransition103(ob103,'back',1000);assert(ob103.step===1,'V103 onboarding back');
const obFin103=onboardingTransition103({...ob103,step:4,goal:'robot',coin:'ETHUSDT',risk:'aggressive'},'finish',1735689600000);
assert(obFin103.done===true&&obFin103.completedAt===1735689600000&&onboardingTransition103(obFin103,'restart',0).done===false,'V103 onboarding finish + restart');
assert(onboardingTransition103(ob103,'skip',0).dismissed===true,'V103 onboarding skip');
const applied103=onboardingApply103({goal:'research',coin:'SOLUSDT',risk:'conservative'});
assert(applied103.coin==='SOLUSDT'&&applied103.riskPct===0.5&&applied103.robotAmount===50&&applied103.goalView==='research','V103 onboarding apply mapping');
assert(onboardingApply103({goal:'moon',coin:'MOON',risk:'wild'}).coin==='BTCUSDT','V103 onboarding apply invalid safe');
assert(emptyStateFor103('trades',0).empty===true&&emptyStateFor103('trades',0).actionView==='trade','V103 empty state trades CTA');
assert(emptyStateFor103('nfts',3).empty===false&&emptyStateFor103('nfts',3).count===3&&emptyStateFor103('bogus',0).kind==='trades','V103 empty state count + fallback');
assert(Object.keys(emptyStateCatalog103()).length===6,'V103 empty catalog 6 kinds');
assert(skeletonRows103('card',3).length===3&&skeletonRows103('list',99).length===12&&skeletonRows103('bogus',0).length===1,'V103 skeleton rows clamp');
assert(skeletonHtml103('card',2).includes('skel103 card')&&skeletonHtml103('list',1).includes('Loading'),'V103 skeleton html');
const toast103a=toastModel103('Saved','success',{},1000,1);
assert(toast103a.type==='success'&&toast103a.duration===4500&&toast103a.id==='toast-1000-1','V103 toast model');
assert(toastModel103('x'.repeat(300),'bogus',{duration:99999},0,2).message.length===240&&toastModel103('m','info',{duration:99999},0,2).duration===12000,'V103 toast clamp + type fallback');
const pruned103=pruneToasts103([toastModel103('old','info',{duration:1500},0,1),toastModel103('new','info',{},10000,2),toastModel103('sticky','warn',{sticky:true},0,3)],10000,4);
assert(pruned103.length===2&&pruned103[0].message==='new','V103 toast prune expired keeps sticky');
assert(confirmModel103({title:'Clear?',danger:true}).danger===true&&confirmModel103(null).confirmLabel==='Confirm','V103 confirm model + defaults');
const snap103=snapshot103({cash:9000,selected:'ETHUSDT',units:{ETHUSDT:2},trades:[{id:'t1'}],priceAlerts:[{id:'a1'}],risk:{riskPct:2},robot:{on:true}});
snap103.trades[0].id='mutated';
assert(snapshot103({cash:9000,trades:[{id:'t1'}]}).trades[0].id==='t1','V103 snapshot deep clone');
const restored103=restoreSnapshot103({cash:10000,selected:'BTCUSDT',extra:'keep'},snap103);
assert(restored103.cash===9000&&restored103.selected==='ETHUSDT'&&restored103.extra==='keep','V103 restore snapshot merge');
let hist103=historyPush103({undo:[],redo:[]},'Risk toggled',{cash:10000,risk:{riskPct:1}},1000,20);
hist103=historyPush103(hist103,'Coin switched',{cash:10000,selected:'BTCUSDT'},2000,20);
assert(hist103.undo.length===2&&hist103.redo.length===0,'V103 history push x2');
const undo103=historyUndo103(hist103,{cash:10000,selected:'ETHUSDT'},3000);
assert(undo103.ok===true&&undo103.label==='Coin switched'&&undo103.snapshot.selected==='BTCUSDT'&&undo103.history.redo.length===1,'V103 history undo');
const redo103=historyRedo103(undo103.history,{cash:10000,selected:'BTCUSDT'},4000);
assert(redo103.ok===true&&redo103.snapshot.selected==='ETHUSDT'&&redo103.history.undo.length===2,'V103 history redo');
assert(historyUndo103({undo:[],redo:[]},{cash:1},0).ok===false&&historyRedo103(null,null,0).ok===false,'V103 history empty safe');
const histCap103=historyPush103({undo:[{label:'a',ts:1,snap:snapshot103({cash:1})},{label:'b',ts:2,snap:snapshot103({cash:2})}],redo:[{label:'x',ts:3,snap:snapshot103({cash:3})}]},'c',{cash:4},4000,2);
assert(histCap103.undo.length===2&&histCap103.undo[0].label==='b'&&histCap103.redo.length===0,'V103 history cap + redo cleared on push');
const san103=sanitizeV103({onboarding:{done:'yes',step:99,goal:'moon',coin:'MOON',risk:'wild'},prefs:{toastPosition:'moon',toastDuration:99999,undoLimit:0},toastLog:[{ts:1,type:'moon',text:'hi'}],undoLog:[{ts:2,label:'x',action:'moon'}],emptyDismissed:['trades','trades','bogus']});
assert(san103.onboarding.done===false&&san103.onboarding.step===4&&san103.onboarding.goal==='learn'&&san103.onboarding.coin==='BTCUSDT','V103 sanitize onboarding');
assert(san103.prefs.toastPosition==='bottom-right'&&san103.prefs.toastDuration===12000&&san103.prefs.undoLimit===1,'V103 sanitize prefs clamp');
assert(san103.toastLog[0].type==='info'&&san103.undoLog[0].action==='push'&&sanitizeV103('nope').prefs.toastDuration===4500,'V103 sanitize logs + non-object safe');
assert(shortcutMap()['Alt+;']==='polish'&&lazyPlan81('polish',[]).run.join()==='v103'&&viewList96().includes('polish')&&viewList96().length===60,'V103 Alt+; + lazy plan + 52 views');
assert(changelog95()[31].v==='V103'&&featureIndex100('polish','all').features.some(f=>f.view==='polish'),'V103 changelog head + feature index');



// ---- V104 deeper simulation: agent market / order book / AMM / cascade / flash crash / whale education ----
const ag104=agentMarket104({agents:120,steps:200,startPrice:100,seed:104});
assert(ag104.path.length===201&&ag104.counts.trend+ag104.counts.meanrev+ag104.counts.noise+ag104.counts.maker===120,'V104 agent market path + agent mix');
assert(agentMarket104({agents:120,steps:200,startPrice:100,seed:104}).finalPrice===ag104.finalPrice,'V104 agent market deterministic per seed');
assert(agentMarket104({agents:120,steps:200,startPrice:100,seed:7}).finalPrice!==ag104.finalPrice,'V104 agent market seed changes outcome');
assert(ag104.buys>0&&ag104.sells>0&&ag104.volatilityPct>=0&&['trending','ranging','high-volatility'].includes(ag104.regime)&&ag104.paperOnly===true,'V104 agent flow + regime + paper only');
assert(agentMarket104({agents:99999,steps:99999,startPrice:-5,seed:0}).agents===1000,'V104 agent inputs clamped');
const bk104=orderBook104({mid:100,levels:10,spreadBps:8,depthUsd:250000,marketBuyUsd:25000,seed:104});
assert(bk104.bids.length===10&&bk104.asks.length===10&&bk104.bestBid<100&&bk104.bestAsk>100&&bk104.spreadBps>0,'V104 order book ladder + spread');
assert(bk104.bids[0].price>bk104.bids[9].price&&bk104.asks[0].price<bk104.asks[9].price,'V104 book prices ordered');
assert(bk104.marketBuy.filledUsd>0&&bk104.marketBuy.vwap>=bk104.bestAsk&&bk104.marketBuy.slippagePct>0,'V104 market buy walk VWAP + slippage');
const bkThin104=orderBook104({mid:100,levels:3,spreadBps:50,depthUsd:1000,marketBuyUsd:100000,seed:1});
assert(bkThin104.marketBuy.unfilledUsd>0&&bkThin104.marketBuy.filledUsd<=1000,'V104 thin book leaves unfilled remainder');
assert(Math.abs(bk104.imbalance)<=1&&orderBook104({mid:100,levels:10,spreadBps:8,depthUsd:250000,marketBuyUsd:25000,seed:104}).bestAsk===bk104.bestAsk,'V104 imbalance bounded + deterministic');
const am104=amm104({reserveX:1000,reserveY:100000,feePct:0.3,tradeUsd:5000});
assert(am104.priceBefore===100&&am104.amountOut>0&&am104.amountOut<50&&am104.feeUsd===15,'V104 AMM quote + fee');
assert(am104.kAfter>=am104.kBefore&&am104.priceAfter>am104.priceBefore&&am104.priceImpactPct>0,'V104 AMM k never decreases + impact');
assert(am104.effectivePrice>am104.priceBefore&&am104.impermanentLossPct<=0,'V104 AMM effective price + IL sign');
assert(amm104({reserveX:1000,reserveY:100000,feePct:0,tradeUsd:0}).amountOut===0,'V104 AMM zero trade safe');
assert(amm104({reserveX:1000,reserveY:100000,feePct:0.3,tradeUsd:50000}).priceImpactPct>am104.priceImpactPct,'V104 AMM bigger trade bigger impact');
const ca104=liquidationCascade104({startPrice:100,shockPct:6,positions:80,leverage:10,seed:104});
assert(ca104.liquidated>0&&ca104.liquidated+ca104.survived===80&&ca104.waves.length>=2,'V104 cascade liquidates in waves');
assert(ca104.totalDropPct>=6&&ca104.finalPrice<94&&ca104.forcedUsd>0,'V104 cascade amplifies initial shock');
assert(liquidationCascade104({startPrice:100,shockPct:6,positions:80,leverage:10,seed:104}).finalPrice===ca104.finalPrice,'V104 cascade deterministic');
assert(liquidationCascade104({startPrice:100,shockPct:2,positions:80,leverage:2,seed:104}).liquidated<=ca104.liquidated,'V104 lower leverage fewer liquidations');
const cr104=flashCrash104({startPrice:100,dropPct:18,recoveryPct:70,minutes:60,seed:104});
assert(cr104.path.length===61&&cr104.troughPrice<85&&cr104.maxDrawdownPct>15,'V104 flash crash trough + drawdown');
assert(cr104.finalPrice>cr104.troughPrice&&cr104.recoveredOfDropPct>50&&cr104.netChangePct<0,'V104 flash crash partial recovery');
assert(flashCrash104({startPrice:100,dropPct:18,recoveryPct:100,minutes:60,seed:104}).netChangePct>-2,'V104 full recovery heals most of drop');
assert(flashCrash104({startPrice:100,dropPct:18,recoveryPct:0,minutes:60,seed:104}).finalPrice<86,'V104 no recovery stays down');
const wh104=whaleSim104({price:100,bookDepthUsd:500000,whaleUsd:150000,spoofPct:60});
assert(wh104.whaleVsDepthPct===30&&wh104.risk==='medium'&&wh104.spoofWallUsd===300000&&wh104.estimatedImpactPct>0,'V104 whale size vs depth + spoof wall');
assert(wh104.phases.length===4&&wh104.detectionSignals.length>=5&&wh104.defenses.length>=5&&wh104.educationalOnly===true,'V104 whale education phases/signals/defenses');
assert(whaleSim104({bookDepthUsd:100000,whaleUsd:90000}).risk==='high'&&whaleSim104({bookDepthUsd:1000000,whaleUsd:10000}).risk==='low','V104 whale risk grading');
const san104=sanitizeV104({seed:0,agent:{agents:99999,steps:1},book:{levels:999,spreadBps:-1},amm:{feePct:99},cascade:{leverage:9999},crash:{dropPct:999},whale:{spoofPct:999},runs:[{ts:1,kind:'amm',headline:'ok'},{ts:2,kind:'moon',headline:'x'}],lastKind:'moon'});
assert(san104.seed===1&&san104.agent.agents===1000&&san104.agent.steps===20&&san104.book.levels===50&&san104.amm.feePct===10,'V104 sanitize clamps');
assert(san104.cascade.leverage===125&&san104.crash.dropPct===95&&san104.whale.spoofPct===100&&san104.runs[1].kind==='agent'&&san104.lastKind===''&&sanitizeV104('nope').seed===104,'V104 sanitize allowlists + non-object safe');
assert(runRecord104('cascade',ca104,1000).headline.includes('liquidated')&&simHeadline104('whale',wh104).includes('risk'),'V104 run record headlines');
assert(shortcutMap()["Alt+'"]==='simlab'&&lazyPlan81('simlab',[]).run.join()==='v104'&&viewList96().includes('simlab')&&viewList96().length===60,'V104 Alt+\' + lazy plan + 53 views');
assert(changelog95()[30].v==='V104'&&featureIndex100('simlab','all').features.some(f=>f.view==='simlab'),'V104 changelog head + feature index');



// ---- V105 signal market ----
const prov105=signalProviders105(105);
assert(prov105.length===8&&prov105.every(p=>p.simulated&&p.paperOnly&&p.priceCredits>=5&&p.winRateSim>=42&&p.winRateSim<=68),'V105 simulated providers');
assert(signalProviders105(105)[0].priceCredits===prov105[0].priceCredits&&signalProviders105(7)[0].name===prov105[0].name,'V105 providers deterministic');
const feed105=signalFeed105(105,12);
assert(feed105.length===12&&feed105.every(s=>['BUY','SELL'].includes(s.side)&&s.confidence>=50&&s.confidence<=95),'V105 simulated signal feed');
assert(feed105[0].ageH<=feed105[11].ageH,'V105 feed newest first');
const sub105=subscribeSignal105(100,[],prov105[0].id,105);
assert(sub105.ok&&sub105.balance===100-prov105[0].priceCredits&&sub105.subscribed.includes(prov105[0].id),'V105 subscribe spends credits');
assert(!subscribeSignal105(100,sub105.subscribed,prov105[0].id,105).ok,'V105 duplicate subscribe blocked');
assert(subscribeSignal105(0,[],prov105[0].id,105).reason==='insufficient-credits','V105 subscribe needs credits');
assert(subscribeSignal105(100,[],'sig99',105).reason==='unknown-provider','V105 unknown provider blocked');
const nft105=strategyNft105(1,'Falcon Momentum','BTCUSDT',92);
assert(nft105.rarity==='legendary'&&nft105.mintCostCredits===100&&nft105.simulated,'V105 legendary strategy NFT');
assert(strategyNft105(2,'','ETHUSDT',80).rarity==='epic'&&strategyNft105(3,'x','SOLUSDT',65).rarity==='rare'&&strategyNft105(4,'x','DOGEUSDT',40).rarity==='common','V105 NFT rarity tiers');
assert(strategyNft105(5,'x','NOPE',50).coin==='BTCUSDT','V105 NFT coin fallback');
const mint105=mintStrategyNft105(150,[],nft105);
assert(mint105.ok&&mint105.balance===50&&mint105.owned.length===1,'V105 mint spends credits');
assert(!mintStrategyNft105(150,mint105.owned,nft105).ok&&mintStrategyNft105(10,[],nft105).reason==='insufficient-credits','V105 mint guards');
const bots105=copyRobots105(105);
assert(bots105.length===8&&bots105[0].rank===1&&bots105[0].pnlPctSim>=bots105[7].pnlPctSim&&bots105.every(b=>b.simulated),'V105 copy-robot leaderboard ranked');
const copy105=copyRobot105(20,[],bots105[0].id,500,105,1000);
assert(copy105.ok&&copy105.balance===15&&copy105.copied[0].allocUsd===500,'V105 copy robot fee + allocation');
assert(!copyRobot105(20,copy105.copied,bots105[0].id,500,105,1000).ok&&copyRobot105(0,[],bots105[0].id,500,105,1000).reason==='insufficient-credits','V105 copy guards');
assert(signalReturn105({side:'BUY',entry:100,exit:110})===10&&signalReturn105({side:'SELL',entry:100,exit:90})===10&&signalReturn105({side:'BUY',entry:100,exit:0})===null,'V105 signal return math');
const acc105=signalAccuracy105([
 {side:'BUY',entry:100,exit:110},{side:'BUY',entry:100,exit:95},{side:'SELL',entry:100,exit:90},
 {side:'BUY',entry:100,exit:0},{side:'BUY',entry:50,exit:55},{side:'SELL',entry:100,exit:105}]);
assert(acc105.total===6&&acc105.closed===5&&acc105.open===1&&acc105.wins===3&&acc105.losses===2&&acc105.accuracyPct===60,'V105 accuracy tracker counts');
assert(acc105.bestPct===10&&acc105.worstPct===-5&&acc105.verdict==='promising-sample','V105 accuracy best/worst/verdict');
assert(signalAccuracy105([{side:'BUY',entry:100,exit:110}]).verdict==='too-few-samples','V105 accuracy sample guard');
const res105=resolveSignal105({side:'BUY',entry:100,exit:0},120,5000);
assert(res105.exit===120&&res105.closedTs===5000&&signalReturn105(res105)===20,'V105 resolve signal');
assert(premiumTiers105().length===3&&premiumTiers105()[1].priceCredits===50&&premiumTiers105()[2].priceCredits===150,'V105 premium tiers');
const tier105=buyTier105(200,'pro',1000000,'free',0);
assert(tier105.ok&&tier105.balance===150&&tier105.tier==='pro'&&tier105.tierUntil===1000000+30*86400000,'V105 buy pro tier');
const tierExt105=buyTier105(200,'pro',2000000,'pro',tier105.tierUntil);
assert(tierExt105.tierUntil===tier105.tierUntil+30*86400000,'V105 tier extension stacks');
assert(!buyTier105(10,'elite',0,'free',0).ok&&!buyTier105(500,'free',0,'free',0).ok,'V105 tier guards');
assert(tierActive105('pro',2000,1000)&&!tierActive105('pro',1000,2000)&&tierActive105('free',0,9999),'V105 tier active check');
assert(creditPacks105().length===3&&buyCredits105(100,'starter').credits===50&&buyCredits105(100,'starter').qexLeft===0,'V105 buy credits with QEX');
assert(buyCredits105(50,'starter').reason==='insufficient-qex'&&buyCredits105(9999,'nope').reason==='unknown-pack','V105 credit pack guards');
assert(spendCredits105(20,5).balance===15&&!spendCredits105(4,5).ok&&spendCredits105(20,0).ok,'V105 spend credits');
assert(claimCredits105(0,100000000).credits===10&&!claimCredits105(100000000,100000001).ok,'V105 daily claim');
const led105=creditLedgerEntry105(1000,'buy',50,'pack',70);
assert(led105.kind==='buy'&&led105.amount===50&&led105.balanceAfter===70&&creditLedgerEntry105(0,'hack',5,'x',5).kind==='spend','V105 credit ledger entry');
const san105=sanitizeV105({seed:0,subscribed:['sig1','sig99','sig1'],tier:'gold',tierUntil:-5,
 credits:{balance:99999999,lifetimeBought:-1,ledger:[{ts:1,kind:'buy',amount:50,note:'ok',balanceAfter:70},{ts:2,kind:'hack',amount:5}]},
 copied:[{id:'bot1',allocUsd:5},{id:'bot99',allocUsd:500}],
 tracked:[{coin:'NOPE',side:'MOON',entry:-1,exit:10}],strategyNfts:[{name:'x',rarity:'mythic',score:999}]});
assert(san105.seed===1&&san105.subscribed.join()==='sig1'&&san105.tier==='free'&&san105.tierUntil===0,'V105 sanitize allowlists');
assert(san105.credits.balance===1000000&&san105.credits.ledger[1].kind==='spend'&&san105.copied.length===1&&san105.copied[0].allocUsd===10,'V105 sanitize clamps');
assert(san105.tracked[0].coin==='BTCUSDT'&&san105.tracked[0].side==='BUY'&&san105.strategyNfts[0].rarity==='common'&&san105.strategyNfts[0].score===100,'V105 sanitize fallbacks');
assert(defaultV105().credits.balance===20&&sanitizeV105('nope').tier==='free','V105 defaults + non-object safe');
assert(shortcutMap()['Alt+]']==='signalmarket'&&lazyPlan81('signalmarket',[]).run.join()==='v105'&&viewList96().includes('signalmarket')&&viewList96().length===60,'V105 Alt+] + lazy plan + 56 views');
assert(changelog95()[29].v==='V105'&&featureIndex100('signalmarket','all').features.some(f=>f.view==='signalmarket'),'V105 changelog head + feature index');


// ---- V106 metaverse ----
const zones106=floorZones106(106);
assert(zones106.length===8&&zones106[0].coin==='BTCUSDT'&&zones106[0].name==='Bitcoin Plaza'&&zones106.every(z=>z.simulated&&z.paperOnly),'V106 floor zones');
assert(JSON.stringify(floorZones106(106))===JSON.stringify(zones106)&&floorZones106(7)[0].crowdSim!==undefined,'V106 floor seeded reproducible');
const mv106=moveAvatar106({x:0,y:1},'right');
assert(mv106.x===1&&mv106.y===1&&mv106.zone===null,'V106 move avatar');
assert(moveAvatar106({x:0,y:0},'left').x===0&&moveAvatar106({x:7,y:7},'down').y===7,'V106 move clamped to floor');
assert(moveAvatar106({x:1,y:1},'left').zone==='BTCUSDT','V106 walking into BTC zone');
const vr106=vrSession106(true,200,'low');
assert(vr106.enabled&&vr106.fov===120&&vr106.stereo&&vr106.warnings.length===2,'V106 VR session clamps + warnings');
assert(!vrSession106(false,90,'medium').stereo&&vrSession106(true,90,'bogus').comfort==='medium','V106 VR off + comfort fallback');
const c3d106=chart3d106([100,110,105,120]);
assert(c3d106.bars.length===4&&c3d106.trendPct===20&&c3d106.direction==='up'&&c3d106.bars[3].heightPct===100,'V106 3D chart bars/trend');
assert(chart3d106([100]).bars.length===0&&chart3d106('nope').direction==='flat'&&chart3d106([120,100]).direction==='down','V106 3D chart guards');
const av106=avatarTrader106('mechanic',250);
assert(av106.emoji==='🔧'&&av106.level===2&&av106.nextLevelXp===400&&av106.xpToNext===150,'V106 avatar level math');
assert(avatarTrader106('bogus',0).style==='robot'&&gainXp106(90,20).leveledUp&&gainXp106(0,5).xp===5,'V106 avatar fallback + XP level up');
const off106=virtualOffice106('space','cockpit',12);
assert(off106.label==='Orbital Station'&&off106.deskLabel==='Cockpit desk'&&off106.visitors===12&&off106.items.length===3,'V106 virtual office');
assert(virtualOffice106('bogus','bogus',-1).theme==='neon','V106 office fallback');
const sp106=spatialLayout106('arc');
assert(sp106.panels.length===6&&sp106.panels[0].rotateY===-35&&sp106.panels[5].rotateY===35&&sp106.panels[0].transform.includes('rotateY(-35deg)'),'V106 spatial arc transforms');
assert(spatialLayout106('bogus').layout==='arc'&&spatialLayout106('grid').panels.every(p=>p.rotateY===0),'V106 spatial fallback + grid');
const san106=sanitizeV106({seed:0,pos:{x:99,y:-1},zone:'NOPE',vr:{enabled:'yes',fov:999,comfort:'wild'},
 avatar:{name:'x'.repeat(80),style:'pirate',color:'pink',xp:-5},
 office:{theme:'castle',desk:'throne',visitors:-1},spatial:{layout:'sphere'},
 log:[{ts:1,text:'ok'}]});
assert(san106.seed===1&&san106.pos.x===7&&san106.pos.y===0&&san106.zone==='BTCUSDT','V106 sanitize pos/zone');
assert(san106.vr.enabled===false&&san106.vr.fov===120&&san106.vr.comfort==='medium','V106 sanitize VR');
assert(san106.avatar.name.length===40&&san106.avatar.style==='robot'&&san106.avatar.color==='green'&&san106.avatar.xp===0,'V106 sanitize avatar');
assert(san106.office.theme==='neon'&&san106.office.desk==='standard'&&san106.spatial.layout==='arc'&&san106.log.length===1,'V106 sanitize office/spatial/log');
assert(defaultV106().zone==='BTCUSDT'&&sanitizeV106('nope').avatar.xp===0,'V106 defaults + non-object safe');
assert(shortcutMap()['Alt+[']==='metaverse'&&lazyPlan81('metaverse',[]).run.join()==='v106'&&viewList96().includes('metaverse')&&viewList96().length===60,'V106 Alt+[ + lazy plan + 56 views');
assert(changelog95()[28].v==='V106'&&featureIndex100('metaverse','all').features.some(f=>f.view==='metaverse'),'V106 changelog head + feature index');

// ---- V107 hedge fund (all simulated) ----
const sim107=hedgeFundSim107({seed:107,strategy:'long-short',days:252,leverage:1.5,volatilityPct:1.1,driftPct:0.05,startNav:100});
assert(sim107.curve.length===253&&sim107.days===252&&sim107.leverage===1.5&&sim107.grossExposurePct===240&&sim107.netExposurePct===60,'V107 fund sim curve/exposure');
assert(JSON.stringify(hedgeFundSim107({seed:107,strategy:'long-short',days:252,leverage:1.5,volatilityPct:1.1,driftPct:0.05,startNav:100}).finalNav)===JSON.stringify(sim107.finalNav),'V107 fund sim seeded reproducible');
assert(hedgeFundSim107({strategy:'trend',leverage:9}).leverage===1.5&&hedgeFundSim107({strategy:'bogus'}).strategy==='long-short','V107 leverage cap + strategy fallback');
assert(sim107.maxDrawdownPct>=0&&sim107.winDaysPct>=0&&sim107.winDaysPct<=100&&sim107.simulated&&sim107.paperOnly,'V107 sim risk stats simulated');
const mgr107=fundManager107({strategy:'long-short',allocations:defaultV107().allocations,drawdownPct:2,volatilityPct:20,leverage:1.5});
assert(mgr107.grossExposurePct===75&&mgr107.netExposurePct===55&&mgr107.cashPct===25&&mgr107.largest.symbol==='BTCUSDT','V107 manager exposures from allocations');
const mgrBad107=fundManager107({strategy:'trend',allocations:[{symbol:'BTCUSDT',weightPct:60,side:'long'}],drawdownPct:20,volatilityPct:50,leverage:3});
assert(mgrBad107.decisions.length>=3&&mgrBad107.rebalanceNeeded&&mgrBad107.riskLevel==='extreme','V107 manager de-risk decisions');
const inv107=investorDashboard107(defaultV107().investors,112.5,90);
assert(inv107.totalShares===10000&&inv107.aum===1125000&&inv107.totalContributed===1000000&&inv107.totalPnl===125000,'V107 investor dashboard AUM/P-L');
assert(inv107.rows[0].ownershipPct===40&&inv107.rows[0].value===450000&&inv107.rows[0].redeemable&&inv107.rows.find(r=>r.id==='inv-gamma').lockupDaysLeft===30,'V107 ownership + lockup');
assert(subscribe107(11250,112.5).sharesIssued===100&&redeem107(100,112.5,400,90).proceeds===11250,'V107 subscribe/redeem at NAV');
assert(redeem107(100,112.5,30,90).blocked&&redeem107(100,112.5,30,90).proceeds===0,'V107 redemption blocked in lockup');
const nav107=navCalculator107(defaultV107().navCalc);
assert(nav107.grossAssets===1150000&&nav107.netAssets===1125000&&nav107.navPerShare===112.5&&nav107.returnSinceInceptionPct===12.5,'V107 NAV calculator math');
assert(navCalculator107({holdings:[{value:500},{value:300}],cash:200,liabilities:100,accruedFees:0,sharesOutstanding:10}).navPerShare===90,'V107 NAV holdings array');
const fees107=performanceFees107({navPerShare:112.5,highWaterMark:105,hurdlePct:5,periodDays:365,performanceFeePct:20,managementFeePct:2,aum:1125000,sharesOutstanding:10000});
assert(fees107.hurdleNav===110.25&&fees107.profitAboveHurdlePerShare===2.25&&fees107.performanceFeePerShare===0.45&&fees107.totalPerformanceFee===4500,'V107 performance fee above hurdle/HWM');
assert(fees107.managementFee===22500&&fees107.totalFees===27000&&fees107.netNavPerShare===109.8&&fees107.newHighWaterMark===109.8&&fees107.crystallizes,'V107 2-and-20 totals + new HWM');
const feesNo107=performanceFees107({navPerShare:108,highWaterMark:110,hurdlePct:5,periodDays:365,performanceFeePct:20,managementFeePct:2,aum:1080000,sharesOutstanding:10000});
assert(!feesNo107.crystallizes&&feesNo107.totalPerformanceFee===0&&feesNo107.newHighWaterMark===110,'V107 no perf fee below HWM');
const report107=fundReport107({fund:defaultV107().fund,sim:sim107,investors:inv107,fees:fees107,manager:mgr107});
assert(report107.includes('SIMULATED')&&report107.includes('No real money')&&report107.includes('NAV per share')&&report107.includes('Manager notes'),'V107 fund report markdown + disclaimer');
const san107=sanitizeV107({seed:0,fund:{strategy:'yolo',navPerShare:-5,managementFeePct:99,performanceFeePct:99,lockupDays:-1},
 sim:{days:99999,leverage:99},investors:[{name:'X'.repeat(90),contributed:-1,shares:10,daysHeld:5},'junk'],
 allocations:[{symbol:'BTCUSDT',weightPct:500,side:'sideways'},{symbol:'NOPE',weightPct:10,side:'long'},{symbol:'CASH',weightPct:10,side:'long'}],
 log:[{ts:1,text:'hi'},'junk']});
assert(san107.seed===1&&san107.fund.strategy==='long-short'&&san107.fund.managementFeePct===10&&san107.fund.performanceFeePct===50,'V107 sanitize fund clamps');
assert(san107.sim.days===1000&&san107.sim.leverage===4&&san107.investors.length===1&&san107.investors[0].name.length===60,'V107 sanitize sim/investors');
assert(san107.allocations.length===2&&san107.allocations[0].weightPct===200&&san107.allocations[0].side==='long'&&san107.allocations[1].side==='cash'&&san107.log.length===1,'V107 sanitize allocations/log');
assert(defaultV107().fund.navPerShare===112.5&&sanitizeV107('nope').investors.length===4,'V107 defaults + non-object safe');
assert(shortcutMap()['Alt+\\']==='hedgefund'&&lazyPlan81('hedgefund',[]).run.join()==='v107'&&viewList96().includes('hedgefund')&&viewList96().length===60,'V107 Alt+\\ + lazy plan + 57 views');
assert(changelog95()[27].v==='V107'&&featureIndex100('hedgefund','all').features.some(f=>f.view==='hedgefund'),'V107 changelog head + feature index');

// ---- V108 exchange (all simulated) ----
const pairs108=exchangePairs108(108,{BTCUSDT:100000});
assert(pairs108.length===9&&pairs108[0].pair==='BTC/USDT'&&pairs108[0].price===100000&&pairs108[0].priceSource==='live','V108 pairs live price');
assert(pairs108[8].symbol==='QEXUSDT'&&pairs108[8].price===null&&pairs108.every(p=>p.simulated&&p.paperOnly),'V108 QEX pair simulated');
assert(JSON.stringify(exchangePairs108(108,{}))===JSON.stringify(exchangePairs108(108,{})),'V108 pairs seeded reproducible');
const ex108=centralExchange108({seed:108,prices:{BTCUSDT:100000}});
assert(ex108.pairCount===9&&ex108.volume24hUsdt>0&&ex108.feeRevenue24hUsdt>0&&ex108.simulatedUsers>100000,'V108 central exchange overview');
assert(ex108.depositsEnabled===false&&ex108.withdrawalsEnabled===false&&ex108.realOrdersEnabled===false,'V108 no deposits/withdrawals/real orders');
const book108in=[{id:'b1',side:'buy',price:99,qty:2,ts:1},{id:'b2',side:'buy',price:98,qty:3,ts:2},
 {id:'a1',side:'sell',price:101,qty:1,ts:3},{id:'a2',side:'sell',price:101,qty:2,ts:4},{id:'a3',side:'sell',price:103,qty:5,ts:5}];
const ob108=orderBook108(book108in);
assert(ob108.bestBid===99&&ob108.bestAsk===101&&ob108.mid===100&&ob108.spreadBps===200,'V108 order book best/mid/spread');
assert(ob108.asks.length===2&&ob108.asks[0].qty===3&&ob108.bidQty===5&&ob108.askQty===8,'V108 order book aggregation');
const match108=matchingEngine108(book108in,{id:'you1',side:'buy',type:'limit',price:102,qty:2,owner:'you',ts:10},{takerFeePct:0.1});
assert(match108.status==='filled'&&match108.filledQty===2&&match108.avgPrice===101&&match108.notionalUsdt===202,'V108 matching limit fill at maker price');
assert(match108.fills.length===2&&match108.fills[0].makerOrderId==='a1'&&match108.fills[1].makerOrderId==='a2','V108 price-time priority order');
assert(match108.feeUsdt===0.202&&match108.bookAfter.find(o=>o.id==='a2').qty===1,'V108 taker fee + partial maker remainder');
const sweep108=matchingEngine108(book108in,{side:'buy',type:'market',qty:10},{takerFeePct:0.1,feeDiscountPct:50});
assert(sweep108.status==='partially-filled'&&sweep108.filledQty===8&&sweep108.remainingQty===2&&sweep108.effectiveTakerFeePct===0.05,'V108 market sweep partial + QEX fee discount');
assert(sweep108.avgPrice===102.25&&sweep108.bookAfter.every(o=>o.side==='buy'),'V108 sweep avg price, asks consumed');
const rest108=matchingEngine108(book108in,{id:'you2',side:'buy',type:'limit',price:97,qty:1,owner:'you',ts:11},{});
assert(rest108.status==='resting'&&rest108.filledQty===0&&rest108.bookAfter.some(o=>o.id==='you2'&&o.price===97),'V108 non-crossing limit rests on book');
const sell108=matchingEngine108(book108in,{side:'sell',type:'limit',price:99,qty:3},{takerFeePct:0.1});
assert(sell108.filledQty===2&&sell108.remainingQty===1&&sell108.bookAfter.some(o=>o.side==='sell'&&o.price===99&&o.qty===1),'V108 sell matches best bid then rests');
const mm108=marketMaker108({mid:100,spreadBps:20,levels:5,sizeUsdt:10000,inventoryPct:0});
assert(mm108.quotes.length===5&&mm108.bestBid===99.9&&mm108.bestAsk===100.1&&mm108.spreadCapturePerRoundTripUsdt===20,'V108 market maker ladder/capture');
assert(marketMaker108({mid:100,spreadBps:20,levels:3,sizeUsdt:1000,inventoryPct:100,skewBps:5}).center===99.95,'V108 long inventory skews quotes down');
assert(marketMaker108({mid:100,inventoryPct:-100,skewBps:5}).center===100.05,'V108 short inventory skews quotes up');
const list108=listingSimulator108({name:'Mechanic Token',ticker:'mech',liquidity:70,community:65,audit:80,tokenomics:60,team:55,volume:50});
assert(list108.ticker==='MECH'&&list108.pair==='MECH/USDT'&&list108.score===66.8&&list108.decision==='review','V108 listing weighted score/review');
assert(listingSimulator108({liquidity:90,community:90,audit:90,tokenomics:90,team:90,volume:90}).decision==='list','V108 listing approve high score');
const listBad108=listingSimulator108({liquidity:10,community:10,audit:10,tokenomics:10,team:10,volume:10});
assert(listBad108.decision==='reject'&&listBad108.listingFeeQex===0&&listBad108.risks.length>=6,'V108 listing reject + risks');
const ieo108=ieoLaunchpad108({project:'RobotChain',ticker:'robo',priceUsdt:0.05,hardcapUsdt:500000,raisedUsdt:320000,commitUsdt:1000,vestingMonths:6,tgePct:20});
assert(ieo108.oversubscribedX===0.642&&ieo108.fillRatioPct===100&&ieo108.allocatedUsdt===1000&&ieo108.refundUsdt===0&&ieo108.tokens===20000,'V108 IEO under hardcap full fill');
const ieoOver108=ieoLaunchpad108({priceUsdt:0.05,hardcapUsdt:500000,raisedUsdt:999000,commitUsdt:1000,vestingMonths:6,tgePct:20});
assert(ieoOver108.oversubscribedX===2&&ieoOver108.fillRatioPct===50&&ieoOver108.allocatedUsdt===500&&ieoOver108.refundUsdt===500&&ieoOver108.tokens===10000,'V108 IEO oversubscribed pro-rata + refund');
assert(ieoOver108.schedule.length===7&&ieoOver108.schedule[0].tokens===2000&&ieoOver108.scenarios[3].multiple===5&&ieoOver108.scenarios[3].roiPct===400,'V108 IEO vesting schedule + scenarios');
const qex108=qexUtility108({qexBalance:2500,volume30dUsdt:25000,holdDays:90,stakedQex:1000,burnPct:20});
assert(qex108.tier==='Gold'&&qex108.feeDiscountPct===27&&qex108.effectiveTakerFeePct===0.073,'V108 QEX Gold tier + loyalty discount');
assert(qex108.monthlyFeesUsdt===25&&qex108.monthlySavedUsdt===6.75&&qex108.ieoBoostPct===25&&qex108.stakingRewardYearQex===80,'V108 QEX savings/boost/staking');
assert(qex108.nextTier.name==='Platinum'&&qex108.nextTier.qexNeeded===7500&&qex108.disclaimer.includes('not a real token'),'V108 QEX next tier + disclaimer');
assert(qexUtility108({qexBalance:0}).tier==='Bronze'&&qexUtility108({qexBalance:60000}).tier==='Diamond','V108 QEX tier bounds');
const san108=sanitizeV108({seed:0,exchange:{makerFeePct:99,takerFeePct:-1,withdrawalsEnabled:true,depositsEnabled:true},
 book:{symbol:'NOPE',orders:[{id:'x',side:'buy',offsetPct:99,qty:1},{id:'y',side:'hold',qty:1},{id:'z',side:'sell',offsetPct:1,qty:0}]},
 mm:{spreadBps:99999,levels:99,inventoryPct:500},listing:{ticker:'me-ch!',audit:500,lastDecision:'yolo'},
 ieo:{ticker:'ro bo',priceUsdt:-1,vestingMonths:99,tgePct:500},qex:{burnPct:500},log:[{ts:1,text:'hi'},'junk']});
assert(san108.seed===1&&san108.exchange.makerFeePct===5&&san108.exchange.withdrawalsEnabled===false&&san108.exchange.depositsEnabled===false,'V108 sanitize exchange, withdrawals forced off');
assert(san108.book.symbol==='BTCUSDT'&&san108.book.orders.length===1&&san108.book.orders[0].offsetPct===50,'V108 sanitize book orders');
assert(san108.mm.spreadBps===1000&&san108.mm.levels===20&&san108.mm.inventoryPct===100,'V108 sanitize market maker clamps');
assert(san108.listing.ticker==='MECH'&&san108.listing.audit===100&&san108.listing.lastDecision===''&&san108.ieo.ticker==='ROBO','V108 sanitize listing/IEO tickers');
assert(san108.ieo.vestingMonths===60&&san108.ieo.tgePct===100&&san108.qex.burnPct===100&&san108.log.length===1,'V108 sanitize IEO/QEX/log');
assert(defaultV108().book.orders.length===6&&sanitizeV108('nope').ieo.ticker==='ROBO','V108 defaults + non-object safe');
assert(shortcutMap()['Alt+`']==='exchange'&&lazyPlan81('exchange',[]).run.join()==='v108'&&viewList96().includes('exchange')&&viewList96().length===60,'V108 Alt+` + lazy plan + 58 views');
assert(changelog95()[26].v==='V108'&&featureIndex100('exchange','all').features.some(f=>f.view==='exchange'),'V108 changelog head + feature index');


// ---- V109 blockchain (all simulated) ----
const d109=defaultV109();
assert(d109.chain.height===128&&d109.chain.realChain===false&&d109.mempool.length===5,'V109 defaults, no real chain');
assert(hash109('quant',64).length===64&&hash109('quant')===hash109('quant')&&address109('alice').length===42,'V109 deterministic hash/address');
const ex109=explorer109({seed:109,height:128,mempool:d109.mempool});
assert(ex109.blocks.length===12&&ex109.blocks[0].height===128&&ex109.blocks[11].height===117,'V109 explorer recent blocks');
assert(ex109.pendingTx===5&&ex109.realChain===false&&ex109.simulated&&ex109.paperOnly,'V109 explorer simulated flags');
assert(JSON.stringify(explorer109({seed:109,height:128}).blocks)===JSON.stringify(explorer109({seed:109,height:128}).blocks),'V109 explorer seeded reproducible');
assert(explorerSearch109('128',{explorer:ex109,mempool:d109.mempool}).kind==='block','V109 search by height');
assert(explorerSearch109('tx-sim-1',{explorer:ex109,mempool:d109.mempool}).kind==='transaction','V109 search pending tx');
assert(explorerSearch109(ex109.latestHash.slice(0,10),{explorer:ex109}).found===true,'V109 search by hash prefix');
assert(explorerSearch109('nothing-here',{explorer:ex109}).found===false,'V109 search miss');
const pool109=txPool109(d109.mempool,12);
assert(pool109.pending===5&&pool109.eligible===4&&pool109.stuck===1,'V109 pool eligible/stuck');
assert(pool109.txs[0].id==='tx-sim-1'&&pool109.txs[0].tipGwei===18&&pool109.congestion==='low','V109 pool tip ordering');
const add109=addTx109([],{amount:1,gas:21000,gasPriceGwei:20},1000);
assert(add109.ok===true&&add109.feeQnt===0.00042&&add109.pool.length===1,'V109 add tx + fee');
assert(addTx109([],{amount:9999,gas:21000,gasPriceGwei:20},1000).ok===false,'V109 add tx insufficient balance');
assert(addTx109([],{amount:1,gas:1000,gasPriceGwei:20},1000).ok===false,'V109 add tx gas too low');
const prod109=blockProducer109({mempool:d109.mempool,height:128,gasLimit:200000,baseFeeGwei:12,rewardQnt:2,ts:1});
assert(prod109.block.height===129&&prod109.block.txCount===3&&prod109.gasUsed===127000,'V109 producer packs by tip to gas limit');
assert(prod109.remaining.length===2&&prod109.gasUtilizationPct===63.5,'V109 producer remaining/utilization');
assert(prod109.tipsQnt===0.001291&&prod109.burnedQnt===0.001524&&prod109.producerEarningsQnt===2.001291,'V109 producer tips/burn/earnings');
assert(prod109.block.hash.length===64&&prod109.block.txIds.join()=== 'tx-sim-1,tx-sim-2,tx-sim-3','V109 producer block hash/tx ids');
const vault109=smartContract109({name:'Mechanic Vault',template:'vault'});
assert(vault109.address.length===42&&vault109.deployGas===420000&&vault109.functions.join()==='deposit,withdraw','V109 contract deploy vault');
let call109=callContract109({id:vault109.id,name:vault109.name,template:'vault',address:vault109.address,balance:0,totalSupply:0,votesFor:0,votesAgainst:0,calls:0},'deposit',10);
assert(call109.ok===true&&call109.contract.balance===10&&call109.gasUsed===55000,'V109 contract deposit state');
assert(callContract109(call109.contract,'withdraw',99).reverted===true,'V109 contract withdraw revert');
assert(callContract109(call109.contract,'mint',1).reverted===true,'V109 contract unknown function revert');
const vote109=callContract109({template:'voting',balance:0,totalSupply:0,votesFor:0,votesAgainst:0,calls:0},'voteFor',0);
assert(vote109.ok===true&&vote109.contract.votesFor===1,'V109 voting contract');
const tok109=tokenFactory109({name:'Mechanic Token',symbol:'MECH',supply:100000000,taxPct:60,ownerPct:60,mintable:true,burnable:false});
assert(tok109.ok===true&&tok109.distribution[0].amount===60000000&&tok109.distribution.reduce((s,x)=>s+x.pct,0)===100,'V109 token distribution sums 100');
assert(tok109.warnings.length>=4&&tok109.disclaimer.includes('not created on any blockchain'),'V109 token warnings/disclaimer');
assert(tokenFactory109({symbol:'X',supply:0}).ok===false,'V109 token invalid supply/symbol');
const cons109=consensus109({type:'pos',validators:21,stakeQnt:1000000,maliciousPct:5});
assert(cons109.safe===true&&cons109.finalitySec===8&&cons109.attackCostUsd===850000,'V109 PoS consensus safe/finality/cost');
assert(cons109.nakamotoCoefficient>=1&&cons109.securityScore>0&&cons109.securityScore<=100,'V109 Nakamoto/score bounds');
assert(consensus109({type:'pos',validators:21,maliciousPct:40}).safe===false,'V109 PoS attack threshold');
const pow109=consensus109({type:'pow',validators:100,hashrateTh:500,maliciousPct:10,blockTimeSec:600});
assert(pow109.finalitySec===3600&&pow109.tpsEstimate===7&&pow109.thresholdPct===50,'V109 PoW finality/tps/threshold');
const san109=sanitizeV109({seed:0,chain:{height:9999999999,baseFeeGwei:999999,realChain:true,symbol:'qn-t!'},
 mempool:[{id:'a',from:'bad',amount:-5,gas:1,gasPriceGwei:20,kind:'yolo'}],
 contracts:[{name:'V',template:'yolo',balance:5}],tokens:[{symbol:'me-ch!',taxPct:500,ownerPct:-1}],
 consensus:{type:'yolo',validators:0,maliciousPct:500},log:[{ts:1,text:'hi'}]});
assert(san109.seed===1&&san109.chain.realChain===false&&san109.chain.symbol==='QNT','V109 sanitize chain, realChain forced off');
assert(san109.mempool.length===1&&san109.mempool[0].gas===21000&&san109.mempool[0].kind==='transfer'&&san109.mempool[0].from.length===42,'V109 sanitize mempool');
assert(san109.contracts[0].template==='vault'&&san109.tokens[0].symbol==='MECH'&&san109.tokens[0].taxPct===100,'V109 sanitize contract/token');
assert(san109.consensus.type==='pos'&&san109.consensus.maliciousPct===100&&san109.log.length===1,'V109 sanitize consensus/log');
assert(sanitizeV109('nope').chain.height===128&&defaultV109().consensus.type==='pos','V109 defaults + non-object safe');
assert(shortcutMap()['Alt+-']==='blockchain'&&lazyPlan81('blockchain',[]).run.join()==='v109'&&viewList96().includes('blockchain')&&viewList96().length===60,'V109 Alt+- + lazy plan + 58 views');
assert(changelog95()[25].v==='V109'&&featureIndex100('blockchain','all').features.some(f=>f.view==='blockchain'),'V109 changelog head + feature index');


// ---- V110 AI agents (all simulated) ----
const roster110=agentRoster110();
assert(roster110.length===8&&roster110[0].id==='trend'&&roster110.every(a=>a.tools.length&&a.mandate),'V110 agent roster 8 specialists');
const d110=defaultV110();
assert(d110.swarm.cash===10000&&d110.memory.length===2&&d110.guardrails.killSwitch===false&&d110.guardrails.requireHumanApproval===true,'V110 defaults, guardrails armed');
const bull110={symbol:'BTCUSDT',price:100000,changePct:4,rsi:62,emaSpreadPct:2,macdPct:0.4,atrPct:1.8,volumeRatio:1.8,sentiment:60};
const bear110={symbol:'BTCUSDT',price:90000,changePct:-6,rsi:28,emaSpreadPct:-2.5,macdPct:-0.5,atrPct:4.5,volumeRatio:0.4,sentiment:-70};
const sigBull110=swarmSignal110(bull110);
assert(sigBull110.action==='buy'&&sigBull110.score===14.5&&sigBull110.agreementPct===50,'V110 swarm bull consensus buy');
assert(sigBull110.buyVotes===4&&sigBull110.sellVotes===1&&sigBull110.holdVotes===3&&sigBull110.sizePct===7.25,'V110 swarm vote split + size');
assert(sigBull110.dissent.join()==='Mean Reverter'&&sigBull110.realOrdersEnabled===false&&sigBull110.paperOnly,'V110 swarm dissent, no real orders');
const sigBear110=swarmSignal110(bear110);
assert(sigBear110.action==='sell'&&sigBear110.score===-28&&sigBear110.agreementPct===63,'V110 swarm bear consensus sell');
assert(swarmSignal110({symbol:'BTCUSDT',price:100000,changePct:0,rsi:50,emaSpreadPct:0,macdPct:0,atrPct:1.2,volumeRatio:1,sentiment:0}).action==='hold','V110 swarm flat market holds');
assert(JSON.stringify(swarmSignal110(bull110))===JSON.stringify(swarmSignal110(bull110)),'V110 swarm deterministic');
const debateBull110=debate110(bull110,2);
assert(debateBull110.transcript.length===8&&debateBull110.verdict==='buy'&&debateBull110.judgeScore===14.5,'V110 debate rounds + judge verdict');
assert(debateBull110.transcript[0].stance==='bull'&&debateBull110.transcript[1].stance==='bear'&&debateBull110.transcript[3].stance==='judge','V110 debate bull/bear/judge stances');
assert(debate110(bear110,3).verdict==='sell'&&debate110(bear110,99).rounds===5,'V110 debate bear verdict + rounds clamp');
const board110=agentLeaderboard110(110,{trend:{decisions:3,wins:2,losses:1,pnlPct:1.42}});
assert(board110.rows.length===8&&board110.rows[0].rank===1&&board110.leader.agentId==='contrarian','V110 leaderboard ranked, seeded leader');
assert(board110.rows.every((r,i)=>i===0||board110.rows[i-1].score>=r.score),'V110 leaderboard sorted by score');
assert(board110.rows.find(r=>r.agentId==='trend').yourWins===2&&board110.disclaimer.includes('not real traders'),'V110 leaderboard attribution merge + disclaimer');
assert(JSON.stringify(agentLeaderboard110(110,{}).rows)===JSON.stringify(agentLeaderboard110(110,{}).rows),'V110 leaderboard seeded reproducible');
let mem110=agentMemory110(d110.memory,{kind:'add',id:'m1',agentId:'trend',memoryKind:'lesson',text:'Volume confirms trend breakouts',importance:8,ts:10});
assert(mem110.ok===true&&mem110.memory.length===3,'V110 memory add');
assert(agentMemory110(mem110.memory,{kind:'add',id:'m1',text:'dup'}).ok===false,'V110 memory duplicate id rejected');
assert(agentMemory110(mem110.memory,{kind:'add',text:'  '}).ok===false,'V110 memory empty rejected');
const recall110=agentMemory110(mem110.memory,{kind:'recall',query:'volume trend'});
assert(recall110.results[0].id==='m1'&&recall110.total===3&&recall110.avgImportance===7.7,'V110 memory recall keyword+importance');
assert(agentMemory110(mem110.memory,{kind:'forget',id:'m1'}).memory.length===2,'V110 memory forget');
let bigMem110=[];for(let i=0;i<55;i++)bigMem110=agentMemory110(bigMem110,{kind:'add',id:'mm'+i,agentId:'risk',memoryKind:'observation',text:'note '+i,importance:i%10+1,ts:i}).memory;
assert(bigMem110.length===50,'V110 memory capped at 50');
assert(agentTools110().length===6&&agentTools110()[0].id==='price_lookup','V110 tool registry allowlist');
const size110=agentTool110('position_size',{equity:10000,riskPct:1,stopPct:2},{});
assert(size110.ok===true&&size110.result.sizeUsd===5000&&size110.result.riskUsd===100&&size110.externalCall===false,'V110 tool position sizer, no external call');
assert(agentTool110('indicator_rsi',{closes:Array.from({length:20},(_,i)=>100+i)},{}).result.rsi===100,'V110 tool RSI rising closes');
assert(agentTool110('indicator_rsi',{closes:[1,2,3]},{}).ok===false,'V110 tool RSI needs 15 closes');
assert(agentTool110('sentiment_scan',{headlines:['Bitcoin surge to record high','Market rally gains']},{}).result.tone==='positive','V110 tool sentiment scan positive');
assert(agentTool110('price_lookup',{symbol:'BTCUSDT',price:100000},{}).result.price===100000,'V110 tool price lookup');
assert(agentTool110('memory_recall',{query:'volume'},{memory:mem110.memory}).result.results[0].id==='m1','V110 tool memory recall');
assert(agentTool110('yolo_tool',{},{}).ok===false,'V110 tool unknown refused');
assert(agentTool110('price_lookup',{price:1},{enabled:{price_lookup:false}}).ok===false,'V110 tool disabled refused');
assert(agentTool110('price_lookup',{realOrder:true},{}).blockedByGuardrail===true,'V110 tool real order refused by guardrail');
const guardOk110=guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:30,agreementPct:75,leverage:1},{tradesToday:1},{},true);
assert(guardOk110.allowed===true&&guardOk110.adjustedSizePct===20&&guardOk110.clamped===true,'V110 guardrails allow + clamp position cap');
assert(guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:10,agreementPct:75},{},{killSwitch:true},true).allowed===false,'V110 guardrails kill switch blocks buy');
assert(guardrails110({action:'hold',symbol:'BTCUSDT',sizePct:0,agreementPct:0},{},{killSwitch:true},false).allowed===true,'V110 guardrails hold always allowed');
assert(guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:10,agreementPct:75},{},{},false).blockedReasons.some(r=>r.includes('Human approval')),'V110 guardrails human approval required');
assert(guardrails110({action:'buy',symbol:'ETHUSDT',sizePct:10,agreementPct:75},{},{allowedSymbols:['BTCUSDT']},true).allowed===false,'V110 guardrails symbol allowlist');
assert(guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:10,agreementPct:30},{},{},true).allowed===false,'V110 guardrails min agreement');
assert(guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:10,agreementPct:75,leverage:10},{},{},true).allowed===false,'V110 guardrails leverage cap');
assert(guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:10,agreementPct:75},{dailyLossPct:5},{},true).allowed===false,'V110 guardrails daily loss limit');
assert(guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:10,agreementPct:75},{tradesToday:5},{},true).allowed===false,'V110 guardrails daily trade limit');
assert(guardOk110.realOrdersEnabled===false&&guardOk110.checks.length===9,'V110 guardrails paper only, 9 checks');
const guardBuy110=guardrails110({action:sigBull110.action,symbol:'BTCUSDT',sizePct:sigBull110.sizePct,agreementPct:sigBull110.agreementPct},{},{},true);
const swarmBuy110=swarmTrade110(d110.swarm,Object.assign({},sigBull110,{ts:1}),100000,guardBuy110);
assert(swarmBuy110.ok===true&&swarmBuy110.trade.amountUsd===725&&swarmBuy110.trade.feeUsd===0.725,'V110 swarm paper buy amount/fee');
assert(swarmBuy110.swarm.cash===9275&&swarmBuy110.swarm.units===0.00724275&&swarmBuy110.swarm.entryVotes.length===4,'V110 swarm buy cash/units/entry voters');
const swarmSell110=swarmTrade110(swarmBuy110.swarm,Object.assign({},sigBear110,{ts:2}),110000,
 guardrails110({action:'sell',symbol:'BTCUSDT',sizePct:10,agreementPct:63},{},{},true));
assert(swarmSell110.ok===true&&swarmSell110.trade.pnlUsd===71.63&&swarmSell110.swarm.cash===10070.91&&swarmSell110.swarm.units===0,'V110 swarm paper sell P/L');
assert(Object.keys(swarmSell110.attribution).length===4&&swarmSell110.attribution.trend.wins===1,'V110 swarm attribution to entry voters');
assert(swarmTrade110(d110.swarm,Object.assign({},sigBull110,{ts:1}),100000,
 guardrails110({action:'buy',symbol:'BTCUSDT',sizePct:10,agreementPct:75},{},{killSwitch:true},true)).blocked===true,'V110 swarm trade blocked by guardrails');
assert(swarmTrade110(d110.swarm,{action:'sell',score:-20},100000,null).ok===false,'V110 swarm sell without position rejected');
const san110=sanitizeV110({seed:0,swarm:{symbol:'NOPE',cash:-5,entryVotes:['trend','yolo'],trades:[{action:'yolo',symbol:'NOPE'}]},
 debate:{rounds:99,lastVerdict:'yolo'},performance:{trend:{wins:2,pnlPct:99999},yolo:{wins:9}},
 memory:[{agentId:'yolo',kind:'yolo',text:'keep me',importance:99},{text:''}],
 tools:{enabled:{price_lookup:false,yolo:true},calls:-1},
 guardrails:{maxPositionPct:99,maxLeverage:99,killSwitch:true,allowedSymbols:['BTCUSDT','NOPE']},
 log:[{ts:1,text:'hi'},'junk']});
assert(san110.seed===1&&san110.swarm.symbol==='BTCUSDT'&&san110.swarm.cash===0&&san110.swarm.entryVotes.join()==='trend','V110 sanitize swarm');
assert(san110.debate.rounds===5&&san110.debate.lastVerdict===''&&san110.performance.trend.wins===2&&san110.performance.trend.pnlPct===10000,'V110 sanitize debate/performance');
assert(san110.memory.length===1&&san110.memory[0].agentId==='risk'&&san110.memory[0].importance===10,'V110 sanitize memory');
assert(san110.tools.enabled.price_lookup===false&&san110.tools.enabled.indicator_rsi===true&&san110.tools.calls===0,'V110 sanitize tools');
assert(san110.guardrails.maxPositionPct===50&&san110.guardrails.maxLeverage===5&&san110.guardrails.killSwitch===true&&san110.guardrails.allowedSymbols.join()==='BTCUSDT','V110 sanitize guardrails');
assert(san110.log.length===1&&sanitizeV110('nope').swarm.cash===10000&&defaultV110().guardrails.maxPositionPct===20,'V110 sanitize log + defaults safe');
assert(shortcutMap()['Alt+=']==='agents'&&lazyPlan81('agents',[]).run.join()==='v110'&&viewList96().includes('agents')&&viewList96().length===60,'V110 Alt+= + lazy plan + 59 views');
assert(changelog95()[24].v==='V110'&&featureIndex100('agents','all').features.some(f=>f.view==='agents'),'V110 changelog head + feature index');


// ---- V111 quantum lab (all simulated) ----
const d111=defaultV111();
assert(d111.circuit.qubits===3&&d111.circuit.gates.length===3&&d111.qubit.cash===10000&&d111.optimizer.cardinality===2,'V111 defaults');
const bell111=quantumState111(2,[{gate:'h',target:0},{gate:'cnot',target:1,control:0}]);
assert(bell111.probabilities.join()=== '0.5,0,0,0.5'&&bell111.entropy===1&&bell111.norm===1,'V111 Bell state probabilities/entropy/norm');
assert(bell111.topProbability===0.5&&bell111.simulated===true&&bell111.disclaimer.includes('No quantum hardware'),'V111 Bell top state + disclaimer');
assert(quantumState111(1,[{gate:'x',target:0}]).probabilities.join()=== '0,1','V111 X gate flips');
assert(quantumState111(1,[{gate:'ry',target:0,angle:90}]).probabilities.join()=== '0.5,0.5','V111 RY 90 superposition');
assert(quantumState111(1,[{gate:'ry',target:0,angle:180}]).probabilities.join()=== '0,1','V111 RY 180 flips');
assert(quantumState111(3,[{gate:'h',target:0},{gate:'h',target:1},{gate:'h',target:2}]).entropy===3,'V111 3 Hadamards entropy 3 bits');
assert(quantumState111(2,[{gate:'x',target:0},{gate:'swap',target:1,control:0}]).probabilities.join()=== '0,1,0,0','V111 SWAP moves excitation');
assert(quantumState111(2,[{gate:'cnot',target:1,control:0}]).probabilities.join()=== '1,0,0,0','V111 CNOT on |00> does nothing');
assert(quantumState111(9,[]).qubits===6&&quantumState111(0,[]).qubits===1,'V111 qubits clamped 1-6');
const meas111=measure111(bell111.probabilities,1024,111);
assert(meas111.counts['00']===520&&meas111.counts['11']===504&&meas111.distinct===2,'V111 measurement counts seeded');
assert(JSON.stringify(measure111(bell111.probabilities,1024,111).counts)===JSON.stringify(meas111.counts),'V111 measurement reproducible');
const blochH111=bloch111(quantumState111(1,[{gate:'h',target:0}]).amplitudes,1,0);
assert(blochH111.x===1&&blochH111.radius===1&&blochH111.pure===true&&blochH111.reducedEntropy===0,'V111 Bloch |+> pure on equator');
const blochBell111=bloch111(bell111.amplitudes,2,0);
assert(blochBell111.radius===0&&blochBell111.reducedEntropy===1&&blochBell111.pure===false,'V111 Bloch Bell qubit maximally mixed');
const entBell111=entanglement111('bell');
assert(entBell111.correlation===1&&entBell111.concurrence===1&&entBell111.chsh===2.828427&&entBell111.violatesBell===true,'V111 Bell correlation/concurrence/CHSH');
assert(entanglement111('singlet').correlation===-1&&entanglement111('singlet').chsh===2.828427,'V111 singlet anti-correlation + CHSH');
const entProd111=entanglement111('product');
assert(entProd111.correlation===0&&entProd111.concurrence===0&&entProd111.chsh===2&&entProd111.violatesBell===false,'V111 product state classical CHSH bound');
const entGhz111=entanglement111('ghz');
assert(entGhz111.qubits===3&&entGhz111.correlation===1&&entGhz111.reducedEntropy===1&&entGhz111.nodes.length===3&&entGhz111.edges.length===3,'V111 GHZ correlation/entropy/graph');
const entW111=entanglement111('w');
assert(entW111.entropy===1.584963&&entW111.reducedEntropy===0.918296&&entW111.correlation===-0.333333,'V111 W state entropies/correlation');
assert(entanglement111('yolo').kind==='bell','V111 entanglement kind fallback');
const qr111=qrng111(64,111);
assert(qr111.ones===34&&qr111.zeros===30&&qr111.balancePct===53.13&&qr111.chiSquare===0.25&&qr111.fairAt95===true,'V111 QRNG balance/chi-square seeded');
assert(qr111.hex==='cc6cba3cc13a9f63'&&qr111.bits.length===64&&qr111.runs===31,'V111 QRNG hex/bits/runs');
assert(qrng111(64,111).bits===qr111.bits&&qrng111(64,112).bits!==qr111.bits,'V111 QRNG reproducible per seed');
assert(qr111.disclaimer.includes('not true quantum entropy'),'V111 QRNG honest disclaimer');
const assets111=[{symbol:'BTCUSDT',expectedReturn:0.012,volatility:0.045},{symbol:'ETHUSDT',expectedReturn:0.014,volatility:0.055},{symbol:'SOLUSDT',expectedReturn:0.018,volatility:0.075},{symbol:'BNBUSDT',expectedReturn:0.010,volatility:0.050}];
const qubo111=quboCost111([1,1,0,0],assets111,{cardinality:2,riskAversion:2,correlation:0.35});
assert(qubo111.cost===-0.00960875&&qubo111.expectedReturn===0.013&&qubo111.selected===2,'V111 QUBO cost/return');
assert(qubo111.volatility===0.04117797&&qubo111.sharpe===0.315703&&qubo111.weights.join()=== '0.5,0.5,0,0','V111 QUBO volatility/Sharpe/weights');
assert(quboCost111([0,0,0,0],assets111,{cardinality:2}).cost===0.06,'V111 QUBO empty selection penalized');
assert(quboCost111([1,1,1,1],assets111,{cardinality:2,riskAversion:2,correlation:0.35}).cost>qubo111.cost,'V111 QUBO cardinality penalty bites');
const qaoaRes111=qaoa111(assets111,{cardinality:2,riskAversion:2,layers:2,correlation:0.35});
assert(qaoaRes111.ok===true&&qaoaRes111.classicalSelection.join()=== 'ETHUSDT,SOLUSDT'&&qaoaRes111.classicalObjective===-0.01023125,'V111 QAOA classical optimum');
assert(qaoaRes111.topStates[0].state==='0110'&&qaoaRes111.optimumProbability===0.143391,'V111 QAOA optimum is top state');
assert(qaoaRes111.expectedObjective===-0.00511237&&qaoaRes111.expectedObjective>qaoaRes111.classicalObjective,'V111 QAOA expected objective above optimum');
assert(Math.abs(Object.values(qaoaRes111.weights).reduce((s,w)=>s+w,0)-1)<0.00001,'V111 QAOA weights sum to 1');
assert(qaoaRes111.weights.SOLUSDT>qaoaRes111.weights.BNBUSDT,'V111 QAOA favours higher-return asset');
assert(JSON.stringify(qaoa111(assets111,{cardinality:2,riskAversion:2,layers:2,correlation:0.35}).weights)===JSON.stringify(qaoaRes111.weights),'V111 QAOA deterministic');
assert(qaoa111([{symbol:'BTCUSDT',expectedReturn:0.01,volatility:0.05}],{}).ok===false,'V111 QAOA needs 2+ assets');
assert(qaoaRes111.disclaimer.includes('No quantum advantage'),'V111 QAOA honest disclaimer');
const reb111=qubitRebalance111({cash:10000,units:{}},{BTCUSDT:0.6,ETHUSDT:0.4},{BTCUSDT:100000,ETHUSDT:3000});
assert(reb111.ok===true&&reb111.equityBefore===10000&&reb111.equityAfter===9990.01&&reb111.cash===0,'V111 qubit rebalance equity/fees');
assert(reb111.units.BTCUSDT===0.05994006&&reb111.units.ETHUSDT===1.33200133&&reb111.trades.length===2,'V111 qubit rebalance units/trades');
const rebSell111=qubitRebalance111({cash:0,units:{BTCUSDT:0.1}},{ETHUSDT:1},{BTCUSDT:100000,ETHUSDT:3000});
assert(rebSell111.ok===true&&rebSell111.trades[0].side==='sell'&&rebSell111.units.ETHUSDT>3&&!rebSell111.units.BTCUSDT,'V111 qubit rebalance sells out');
assert(qubitRebalance111({cash:0,units:{}},{BTCUSDT:1},{BTCUSDT:100000}).ok===false,'V111 qubit rebalance empty rejected');
assert(qubitRebalance111({cash:10000,units:{}},{},{BTCUSDT:100000}).ok===false,'V111 qubit rebalance no weights rejected');
const risk111=quantumRisk111({weights:[0.6,0.4],volatilities:[0.045,0.055],correlation:0.35,confidence:95,scenarios:2000,seed:111});
assert(risk111.portfolioVolatilityPct===4.0358&&risk111.varPct===6.6247&&risk111.cvarPct===8.2687,'V111 quantum risk vol/VaR/CVaR seeded');
assert(risk111.cvarPct>risk111.varPct&&risk111.worstPct===14.8229,'V111 quantum risk tail ordering');
assert(risk111.amplitudeEstimationSpeedup===44.72&&risk111.quantumError<risk111.classicalError,'V111 amplitude estimation error model');
assert(risk111.reliability===93&&risk111.adjustedVarPct===6.7572,'V111 quantum risk noise/decoherence');
assert(quantumRisk111({weights:[1],volatilities:[0.05],confidence:99,scenarios:500,seed:7}).varPct>quantumRisk111({weights:[1],volatilities:[0.05],confidence:90,scenarios:500,seed:7}).varPct,'V111 VaR rises with confidence');
const san111=sanitizeV111({seed:0,circuit:{qubits:99,shots:1,gates:[{gate:'yolo',target:9,control:9,angle:9999}]},
 optimizer:{cardinality:99,weights:{BTCUSDT:2,NOPE:0.5},selection:['BTCUSDT','NOPE']},
 qrng:{bits:99999,lastBits:'0102abc',lastHex:'zz12'},entanglement:{kind:'yolo',chsh:99},
 qubit:{cash:-5,units:{BTCUSDT:0.1,NOPE:5},trades:[{symbol:'NOPE',side:'yolo'}]},
 risk:{confidence:200,scenarios:1},log:[{ts:1,text:'hi'},'junk']});
assert(san111.seed===1&&san111.circuit.qubits===6&&san111.circuit.shots===16&&san111.circuit.gates[0].gate==='h'&&san111.circuit.gates[0].angle===360,'V111 sanitize circuit');
assert(san111.optimizer.cardinality===8&&san111.optimizer.weights.BTCUSDT===1&&!san111.optimizer.weights.NOPE&&san111.optimizer.selection.join()=== 'BTCUSDT','V111 sanitize optimizer');
assert(san111.qrng.bits===1024&&san111.qrng.lastBits==='010'&&san111.qrng.lastHex==='12','V111 sanitize QRNG');
assert(san111.entanglement.kind==='bell'&&san111.entanglement.chsh===2.8285,'V111 sanitize entanglement');
assert(san111.qubit.cash===0&&san111.qubit.units.BTCUSDT===0.1&&!san111.qubit.units.NOPE&&san111.qubit.trades[0].symbol==='BTCUSDT','V111 sanitize qubit portfolio');
assert(san111.risk.confidence===99.9&&san111.risk.scenarios===100&&san111.log.length===1,'V111 sanitize risk/log');
assert(sanitizeV111('nope').qubit.cash===10000&&defaultV111().entanglement.kind==='bell','V111 defaults + non-object safe');
assert(shortcutMap()['Alt+~']==='quantum'&&lazyPlan81('quantum',[]).run.join()==='v111'&&viewList96().includes('quantum')&&viewList96().length===60,'V111 Alt+~ + lazy plan + 60 views');
assert(changelog95()[16].v==='V118'&&changelog95()[17].v==='V117'&&featureIndex100('quantum','all').features.some(f=>f.view==='quantum'),'V118 changelog head + feature index');

assert(src.includes('dashGuest')&&src.includes('panel.hidden=false'),'V113 guest dashboard visible');
assert(!src.includes('ar:{refresh'),'V113 Arabic dictionary removed');

assert(renderPlan115('trade').includes('chart')&&renderPlan115('trade').includes('engine'),'V115 trade view renders chart+engine');
assert(!renderPlan115('dashboard').includes('chart')&&renderPlan115('dashboard').length===0,'V115 dashboard skips heavy renderers');
assert(renderPlan115('marketplace').join()=== 'qex,nft'&&renderPlan115('quantum').length===0,'V115 marketplace/quantum render plans');
assert(savePlan115(true,false)==='queue'&&savePlan115(false,true)==='run-again'&&savePlan115(false,false)==='run','V115 save coalescing plan');
assert(src.includes("apiFetch('/robot'")&&src.includes('robotRuntime'),'V115 frontend persists robot runtime via /robot');
assert(src.includes('baseRevision')&&src.includes('portfolioRevision'),'V115 frontend sends baseRevision');
assert(src.includes("apiFetch('/alerts/test-email'")&&src.includes('alertTestEmail'),'V115 test-email wiring present');
assert(changelog95()[19].v==='V115','V115 changelog sixth');
// ---- V116: server robot frontend wiring ----
assert(src.includes("apiFetch('/robot/tick'")&&src.includes('robotServerTick'),'V116 frontend server-tick button wired');
assert(src.includes('await savePortfolio(); // V116'),'V116 trade alert saves portfolio before server verification');
assert(src.includes('Server robot ON: checks every 5 minutes'),'V116 robot panel explains server cron');

// ---- V117: top-20 coins + real data wiring ----
assert(src.includes("short:'PEPE'")&&src.includes("short:'TRX'")&&src.includes('populateCoinSelects117'),'V117 top-20 coins + select population');
assert(src.includes('fgTrend')&&src.includes('cmcTopList')&&src.includes('renderCmcTop117'),'V117 FG history + CMC top-20 table wiring');
assert(src.includes('setInterval(loadNews,15*60*1000)')&&src.includes('setInterval(loadFearGreed,60*60*1000)'),'V117 news/FG auto-refresh');


// ---- V118: server backtest + leaderboard wiring ----
assert(src.includes("AUTH_API_BASE+'/backtest'")&&src.includes('renderBt118')&&src.includes('Local fallback'),'V118 frontend server backtest with honest local fallback');
assert(src.includes('leaderboardMeta118')&&src.includes('totalOptedIn'),'V118 leaderboard snapshot meta wiring');
assert(changelog95()[16].v==='V118'&&changelog95()[16].title.includes('server backtest'),'V118 changelog third');


// ---- V119: mobile polish + real PWA install + offline cache ----
// Extract and run the pure PWA helpers from app.js source.
const pwa119src = src.slice(src.indexOf('function pwaPlatform119'), src.indexOf('const SNAPSHOT_KEY119'));
const { pwaPlatform119, installState119, snapshotAge119 } = new Function(pwa119src + ';return {pwaPlatform119, installState119, snapshotAge119};')();
assert(pwaPlatform119('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', false) === 'ios', 'V119 iPhone platform ios');
assert(pwaPlatform119('Mozilla/5.0 (Linux; Android 14)', false) === 'android', 'V119 Android platform');
assert(pwaPlatform119('Mozilla/5.0 (Windows NT 10.0)', false) === 'desktop', 'V119 desktop platform');
assert(pwaPlatform119('Mozilla/5.0 (iPhone)', true) === 'installed', 'V119 standalone = installed');
const now119 = 1800000000000;
assert(installState119({standalone:true, platform:'installed', hasPrompt:true, now:now119}) === 'hidden-installed', 'V119 banner hidden when installed');
assert(installState119({platform:'android', hasPrompt:true, dismissedAt:now119-1000, now:now119}) === 'hidden-dismissed', 'V119 banner hidden inside 14d dismiss');
assert(installState119({platform:'android', hasPrompt:true, dismissedAt:now119-15*24*3600*1000, now:now119}) === 'show-prompt', 'V119 banner returns after 14d dismiss');
assert(installState119({platform:'ios', hasPrompt:false, now:now119}) === 'show-ios-steps', 'V119 iOS shows Safari steps (no prompt exists)');
assert(installState119({platform:'desktop', hasPrompt:false, now:now119}) === 'show-manual', 'V119 desktop without prompt = manual steps');
assert(snapshotAge119(now119-30000, now119) === '30s ago' && snapshotAge119(now119-7200000, now119) === '2.0 h ago', 'V119 snapshot age labels');
assert(src.includes('quant_market_snapshot119') && src.includes('restoreMarketSnapshot119') && src.includes('saveMarketSnapshot119'), 'V119 offline price snapshot wiring');
assert(src.includes("if(state.snapshotStale119)return; // V119: never trade on an offline stale snapshot"), 'V119 robot refuses stale snapshot');
assert(src.includes('prices shown are a stale snapshot'), 'V119 manual trade refuses stale snapshot');
assert(src.includes('pwaBanner119') && src.includes('pwaUpdate119') && src.includes('SKIP_WAITING') && src.includes('updatefound'), 'V119 install banner + update prompt wiring');
assert(changelog95()[15].v==='V119' && changelog95()[15].title.includes('PWA install'), 'V119 changelog third');

// ---- V120: finale real audit + reality map + honest labels ----
const html120 = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
assert(changelog95()[14].v==='V120' && changelog95()[14].title.includes('reality map'), 'V120 changelog second');
assert(html120.includes('id="realityMap120"') && html120.includes('PAPER / SIMULATED') && html120.includes('NEVER (by design)'), 'V120 reality map panel');
assert(!html120.includes('Current version — signal market') && !html120.includes('Current version — quantum'), 'V120 stale current tags removed');
assert(html120.indexOf('roadver">V116') < html120.indexOf('roadver">V117') && html120.indexOf('roadver">V119') < html120.indexOf('roadver">V120'), 'V120 roadmap order');
assert((html120.match(/data-view="/g)||[]).length===60 && (html120.match(/data-view-target="/g)||[]).length===60, 'V120 60 views nav parity');
assert(!/[\u0600-\u06FF]/.test(html120+src), 'V120 Arabic still removed');

// ---- V121: real chart (13 timeframes) + real cumulative order book ----
assert(validTimeframe121('1M')==='1M' && validTimeframe121('3d')==='3d' && validTimeframe121('bogus')==='1h' && validTimeframe121('')==='1h', 'V121 timeframe validation');
assert(candleCacheKey121('BTCUSDT','4h')==='BTCUSDT|4h' && candleCacheKey121('BTCUSDT','bogus')==='BTCUSDT|1h', 'V121 candle cache key');
const fresh121={at:1000000,ohlc:Array.from({length:30},()=>({c:1}))};
assert(candleCacheFresh121(fresh121,'1h',1000000+3599999)===true && candleCacheFresh121(fresh121,'1h',1000000+3600000)===false && candleCacheFresh121(null,'1h',0)===false && candleCacheFresh121({at:0,ohlc:[1]},'1h',0)===false, 'V121 candle cache freshness = one candle');
assert(/^\d{2}:\d{2}$/.test(chartTimeLabel121(1700000000000,'15m')) && /^\d{4}-\d{2}-\d{2}$/.test(chartTimeLabel121(1700000000000,'1w')) && chartTimeLabel121('x','1h')==='', 'V121 chart time labels per timeframe');
const cum121=cumulativeDepth121([{price:100,qty:1},{price:99,qty:2},{price:98,qty:1}]);
assert(cum121[0].totalUsd===100 && cum121[1].totalUsd===298 && cum121[2].totalQty===4 && cum121[2].pct===100 && cum121[0].pct===25, 'V121 cumulative depth totals + pct');
const book121=parseDepth({bids:[['100','1'],['99','2']],asks:[['101','1'],['102','1']]},20);
assert(book121.mid===100.5 && book121.spread===1 && Math.abs(book121.spreadPct-0.995)<0.01 && book121.bidUsd===298 && book121.askUsd===203 && book121.imbalancePct>0 && book121.bids[1].totalUsd===298, 'V121 parseDepth mid/spread%/imbalance/cumulative');
assert(bookStats121({bids:[],asks:[]}).mid===null && bookStats121(null).imbalancePct===null, 'V121 book stats empty safe');
assert(changelog95()[13].v==='V121' && changelog95()[13].title.includes('order book'), 'V121 changelog second');
const html121=html120;
assert((html121.match(/data-tf="/g)||[]).length===13 && ['1m','5m','30m','2h','6h','12h','3d','1w','1M'].every(t=>html121.includes('data-tf="'+t+'"')), 'V121 all 13 timeframe buttons');
assert(html121.includes('id="chartOhlc121"') && html121.includes('id="depthMeta121"') && html121.includes('cumulative USDT totals'), 'V121 OHLC readout + depth meta in HTML');
assert(src.includes("limit=500") && src.includes('mergeKline(state.ohlcBy[k.symbol]||[],k,500)') && src.includes('quant_timeframe121') && src.includes('loadSeq121'), 'V121 500 candles + remembered timeframe + race guard wiring');
assert(html121.indexOf('roadver">V120') < html121.indexOf('roadver">V121') && html121.indexOf('roadver">V121') < html121.indexOf('roadver">V122<') && html121.includes('roadver">V135+'), 'V122 roadmap order');
assert(!/[\u0600-\u06FF]/.test(html121+src), 'V121 Arabic still removed');


// ---- V122: real portfolio analytics + CSV export ----
const now122=Date.UTC(2026,11,19,12,0,0);
const a122=portfolioAnalytics122({cash:8000,startingBalance:10000,now:now122,
 symbols:['BTCUSDT','ETHUSDT'],
 units:{BTCUSDT:0.02,ETHUSDT:1},entries:{BTCUSDT:50000,ETHUSDT:2000},
 margins:{BTCUSDT:500,ETHUSDT:2000},leverageBy:{BTCUSDT:2,ETHUSDT:1},
 prices:{BTCUSDT:55000,ETHUSDT:1800},changes:{BTCUSDT:10,ETHUSDT:-10},
 trades:[
  {side:'SELL',s:'BTCUSDT',amount:1100,pnl:100,ts:now122-86400000,fee:1},
  {side:'SELL',s:'ETHUSDT',amount:900,pnl:-50,ts:now122-2*86400000},
  {side:'SELL',s:'BTCUSDT',amount:600,pnl:30,ts:now122-40*86400000},
  {side:'BUY',s:'BTCUSDT',amount:500,pnl:null,ts:now122-3600000}],
 equity:[{t:1,v:10000},{t:2,v:11000},{t:3,v:9900},{t:4,v:10450}]});
assert(a122.value===10400 && a122.totalPnl===400 && a122.unrealizedPnl===-100 && a122.realizedPnl===80, 'V122 value/total/unrealized/realized');
assert(a122.exposure===2900 && Math.abs(a122.grossLeverage-2900/10400)<1e-9 && a122.marginUsed===2500 && a122.openPositions===2, 'V122 exposure/leverage/margin');
assert(a122.positions[0].symbol==='ETHUSDT' && a122.positions[1].unrealized===100 && a122.positions[1].unrealizedPct===20, 'V122 positions sorted by equity + leveraged unrealized %');
assert(Math.abs(a122.largestWeightPct-1800/10400*100)<1e-9 && a122.hhi>0.59 && a122.effectivePositions>1 && a122.effectivePositions<2, 'V122 concentration HHI/effective positions');
assert(a122.estDayPnl===-100, 'V122 estimated day P/L from 24h change');
assert(a122.closedTrades===3 && Math.abs(a122.winRate-200/3)<1e-9 && a122.profitFactor===2.6 && a122.expectancy===26.67, 'V122 win rate/profit factor/expectancy');
assert(a122.avgWin===65 && a122.avgLoss===-50 && a122.payoffRatio===1.3 && a122.currentStreak===1 && a122.longestWinStreak===1 && a122.longestLossStreak===1, 'V122 avg win/loss/payoff/streaks');
assert(a122.volume===3100 && a122.turnover===0.31 && a122.feesPaid===1 && a122.realized7d===50 && a122.realized30d===50, 'V122 volume/turnover/fees/realized windows');
assert(a122.equityPeak===11000 && Math.abs(a122.maxDrawdownPct-10)<1e-9 && Math.abs(a122.currentDrawdownPct-5)<1e-9 && a122.equityVolatilityPct>0, 'V122 equity peak/drawdown/volatility');
const empty122=portfolioAnalytics122({cash:10000,units:{},trades:[],equity:[],symbols:['BTCUSDT']});
assert(empty122.value===10000 && empty122.profitFactor===null && empty122.winRate===null && empty122.maxDrawdownPct===null && empty122.estDayPnl===null && empty122.positions.length===0, 'V122 empty account: nulls, nothing invented');
const csv122=portfolioAnalyticsCsv122(a122,'2026-12-19T12:00:00.000Z');
assert(csv122.startsWith('section,metric,value') && csv122.includes('summary,portfolio_value_usd,10400') && csv122.includes('summary,profit_factor,2.6') && csv122.includes('\npositions\nsymbol,units,') && csv122.includes('ETHUSDT,1,2000,1800'), 'V122 analytics CSV summary + positions');
assert(positionsCsv122(a122).split('\n').length===3 && csvSafe122('=2+2')==="'=2+2" && csvSafe122('a,b')==='"a,b"', 'V122 positions CSV + formula-injection guard');
assert(changelog95()[12].v==='V122' && changelog95()[12].title.includes('analytics'), 'V122 changelog head');
assert(html121.includes('id="analytics122Panel"') && html121.includes('id="exportAnalyticsCsv122"') && html121.includes('id="exportPositionsCsv122"'), 'V122 analytics panel + export buttons in HTML');
assert(src.includes('renderAnalytics122()') && src.includes('quant-extreme-ai-v122-portfolio-analytics-'), 'V122 render + download wiring');
assert(!/[\u0600-\u06FF]/.test(html121+src), 'V122 Arabic still removed');


// ---- V123: real alerts management + email preferences ----
const now123=Date.UTC(2026,11,19,12,0,0);
assert(sanitizeEmailPrefs123(null,true).priceAlerts===true && sanitizeEmailPrefs123(null,true).robotTrades===true && sanitizeEmailPrefs123({priceAlerts:false,robotTrades:false},true).priceAlerts===false,'V123 email prefs sanitize + legacy robot fallback');
assert(alertStatus123({active:true},now123)==='active' && alertStatus123({active:false},now123)==='paused' && alertStatus123({active:true,expiresAt:now123-1},now123)==='expired' && alertStatus123({active:true,repeatHours:6,lastTriggeredAt:now123-3600000},now123)==='cooldown','V123 alert statuses');
assert(priceAlertTriggered({condition:'above',price:100,active:true,expiresAt:now123-1},200,now123)===false && priceAlertTriggered({condition:'above',price:100,active:true,repeatHours:6,lastTriggeredAt:now123-3600000},200,now123)===false && priceAlertTriggered({condition:'above',price:100,active:true,repeatHours:6,lastTriggeredAt:now123-7*3600000},200,now123)===true,'V123 expiry + repeat cooldown in trigger check');
assert(alertDistancePct123({price:110},100)===10 && alertDistancePct123({price:90},100)===-10 && alertDistancePct123({price:90},0)===null,'V123 distance to target');
const alerts123=[{id:'a',symbol:'BTCUSDT',condition:'above',price:110,active:true,createdAt:1,note:'breakout'},{id:'b',symbol:'ETHUSDT',condition:'below',price:90,active:false,createdAt:2},{id:'c',symbol:'SOLUSDT',condition:'above',price:105,active:true,createdAt:3,repeatHours:24,lastTriggeredAt:now123-1000}];
assert(filterAlerts123(alerts123,{q:'breakout'}, {},now123).length===1 && filterAlerts123(alerts123,{status:'paused'},{},now123)[0].id==='b' && filterAlerts123(alerts123,{sort:'closest'},{BTCUSDT:100,ETHUSDT:100,SOLUSDT:100},now123)[0].id==='c','V123 search/filter/closest sort');
const sum123=alertSummary123(alerts123,now123);
assert(sum123.total===3 && sum123.active===1 && sum123.paused===1 && sum123.cooldown===1 && sum123.repeat===1,'V123 alert summary counts');
assert(changelog95()[11].v==='V123' && changelog95()[11].title.includes('alerts management'),'V123 changelog head');
assert(html121.includes('id="emailPrefs123Panel"') && html121.includes('id="alertRepeat123"') && html121.includes('id="alertSearch123"') && html121.includes('id="alertPauseAll123"'),'V123 alerts management + prefs UI in HTML');
assert(src.includes('emailPrefs:sanitizeEmailPrefs123') && src.includes('filterAlerts123(state.priceAlerts'),'V123 prefs payload + management wiring');
assert(html121.indexOf('roadver">V122')<html121.indexOf('roadver">V123') && html121.indexOf('roadver">V123')<html121.indexOf('roadver">V124') && html121.includes('roadver">V125') && html121.includes('roadver">V135+'),'V124 roadmap order');
assert(!/[\u0600-\u06FF]/.test(html121+src),'V123 Arabic still removed');


// ---- V124: performance + code split / lazy load ----
const syms124=['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT'];
assert(JSON.stringify(prioritySymbols124(syms124,'SOLUSDT',['XRPUSDT'],'BOTH',false))===JSON.stringify(['BTCUSDT','ETHUSDT','SOLUSDT','XRPUSDT']),'V124 priority: selected+BTC+ETH+held, robot off ignores assets');
assert(prioritySymbols124(syms124,'BTCUSDT',[],'ALL',true).length===5 && prioritySymbols124(syms124,'SOLUSDT',[],'BNBUSDT',true).includes('BNBUSDT'),'V124 priority: robot ALL/single assets when on');
assert(tickRenderPlan124('dashboard','kline').length===0 && tickRenderPlan124('trade','kline').join()===['chart','ai'].join() && tickRenderPlan124('charts','depth').join()==='depthchart' && tickRenderPlan124('patterns','kline').join()==='v77','V124 tick render plan view-gated');
assert(chunkNeededForView124('changelog') && chunkNeededForView124('academy') && !chunkNeededForView124('dashboard'),'V124 chunk needed views');
assert(quantData124() && quantData124().changelog[1].v==='V133' && quantData124().changelog[2].v==='V132' && quantData124().lessons.length===8 && quantData124().glossary.length>=20 && quantData124().i18n.fr && quantData124().i18n.es && quantData124().i18n.de,'V124 lazy chunk data complete');
assert(!src.includes("{v:'V123',title:'Real alerts") && src.includes("s.src='chunks/data124.js'") && src.includes('ensureDataChunk124') && src.includes('idle124(()=>ensureDataChunk124(),6000)'),'V124 changelog split out + lazy loader + idle prefetch');
assert(src.includes('scheduleDeferredCandles124(deferred,tf,seq,force)') && src.includes('flushDeferredCandles124()') && src.includes('prioritySymbols124(SYMBOLS'),'V124 priority + deferred candle loading wiring');
assert(src.includes("currentView==='quantum')renderV111()") && src.includes("currentView==='changelog')renderV95()") && !src.includes('try{renderV111()}catch(e){}'),'V124 boot renders gated to active view');
assert(src.includes("tickRenderPlan124(currentView,'kline')") && src.includes('document.hidden'),'V124 tick gating + hidden-tab skip wiring');
assert(html121.includes('rel="preload" href="app.js"') && html121.includes('roadver">V124') && html121.includes('QUANT EXTREME AI V134'),'V124 preload + version in HTML');
const sw124=readFileSync(new URL('../../sw.js', import.meta.url),'utf8');
assert(sw124.includes('quant-extreme-ai-v134') && !sw124.includes("'./chunks/data124.js'"),'V124 SW cache bumped, chunk not precached');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V124 Arabic still removed');


// ---- V125: accessibility, keyboard + screen reader ----
assert(focusTrapIndex125(3,2,false)===0 && focusTrapIndex125(3,0,true)===2 && focusTrapIndex125(3,1,false)===2 && focusTrapIndex125(3,-1,false)===0 && focusTrapIndex125(3,-1,true)===2 && focusTrapIndex125(0,0,false)===-1,'V125 focus trap wraps both ways');
assert(sidebarHidden125(390,false,false)===true && sidebarHidden125(390,true,false)===false && sidebarHidden125(1280,false,false)===false && sidebarHidden125(1280,false,true)===true,'V125 off-canvas sidebar hidden only when closed off-canvas');
assert(paletteOptionId125(2)==='paletteOpt125-2' && paletteOptionId125(-1)==='paletteOpt125-0','V125 palette option ids');
assert(chartKeyIndex125('ArrowLeft',5,120)===4 && chartKeyIndex125('ArrowRight',119,120)===119 && chartKeyIndex125('Home',50,120)===0 && chartKeyIndex125('End',50,120)===119 && chartKeyIndex125('PageDown',50,120)===40 && chartKeyIndex125('PageUp',50,120)===60 && chartKeyIndex125('ArrowLeft',null,120)===118 && chartKeyIndex125('x',5,120)===null && chartKeyIndex125('ArrowLeft',5,0)===null,'V125 chart keyboard crosshair');
assert(changelog95()[9].v==='V125' && changelog95()[9].title.includes('Accessibility'),'V125 changelog head');
assert(html121.includes('role="combobox"') && html121.includes('aria-activedescendant')===false && html121.includes('id="paletteList" class="palettelist" role="listbox"'),'V125 palette combobox/listbox in HTML');
assert(html121.includes('<canvas id="chart" height="300" tabindex="0" role="img"') && html121.includes('chartKeys125'),'V125 keyboard chart canvas');
assert((html121.match(/<canvas[^>]*role="img"[^>]*aria-label=/g)||[]).length>=24,'V125 all canvases named role img');
assert((html121.match(/aria-pressed=/g)||[]).length>=18 && html121.includes('scope="col"') && html121.includes('scope="row"'),'V125 aria-pressed toggles + table scope');
assert(html121.includes('<div class="topclock" aria-hidden="true">') && html121.includes('role="region" aria-label="Cookie and storage consent"'),'V125 clock not live region, consent non-modal region');
assert(src.includes('openModal125($(\'nftModal\')') && src.includes('closeModal125(overlay)') && src.includes('openModal125(o)') && src.includes('sb.inert=hidden'),'V125 modal trap + inert sidebar wiring');
const css125=readFileSync(new URL('../../style.css', import.meta.url),'utf8');
assert(css125.includes('forced-colors:active') && css125.includes('prefers-contrast:more') && css125.includes('pointer:coarse'),'V125 forced-colors/contrast/target CSS');
assert(html121.indexOf('roadver">V124')<html121.indexOf('roadver">V125') && html121.includes('roadver">V135+'),'V125 roadmap order');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V125 Arabic still removed');


// ---- V126: real settings sync + real server backups (frontend wiring) ----
assert(sanitizeUiSettings126({theme:'neon',lang:'ar',timeframe:'7m',selected:'XXX'}).theme==='dark' && sanitizeUiSettings126({lang:'fr',timeframe:'4h',selected:'ETHUSDT'}).selected==='ETHUSDT','V126 frontend ui settings sanitize');
assert(changelog95()[8].v==='V126' && changelog95()[8].title.includes('settings sync') && changelog95()[9].v==='V125','V126 changelog head');
assert(src.includes("apiFetch('/settings'") && src.includes("apiFetch('/backups'") && src.includes("'/backups/restore'") && src.includes('queueSettingsSync126') && src.includes('applyUiSettings126(pf.ui126)'),'V126 settings sync + server backup wiring');
assert(html121.includes('id="serverBackupList126"') && html121.includes('real server backups') && !html121.includes('Backup / restore (simulated cloud)'),'V126 backup panel is real, not simulated');
assert(html121.indexOf('roadver">V125')<html121.indexOf('roadver">V126') && html121.includes('roadver">V135+') && html121.includes('QUANT EXTREME AI V134'),'V126 roadmap order + version');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V126 Arabic still removed');


// ---- V127: daily email digest + real browser notifications (frontend wiring) ----
assert(digestHourUi127(0)===0 && digestHourUi127(23)===23 && digestHourUi127(24)===7 && digestHourUi127('x')===7,'V127 frontend digest hour clamp');
assert(sanitizeEmailPrefs123({dailyDigest:true,digestHourUtc:5}).dailyDigest===true && sanitizeEmailPrefs123({}).dailyDigest===false && sanitizeEmailPrefs123({digestHourUtc:99}).digestHourUtc===7,'V127 frontend email prefs digest sanitize');
assert(browserNotifState127(false,'granted',true)==='unsupported' && browserNotifState127(true,'denied',true)==='denied' && browserNotifState127(true,'default',true)==='default' && browserNotifState127(true,'granted',false)==='granted-off' && browserNotifState127(true,'granted',true)==='granted-on','V127 browser notification states');
assert(shouldBrowserNotify127(true,'granted',true)===true && shouldBrowserNotify127(true,'granted',false)===false && shouldBrowserNotify127(true,'denied',true)===false,'V127 browser notify gate');
assert(changelog95()[7].v==='V127' && changelog95()[7].title.includes('Daily email digest') && changelog95()[8].v==='V126','V127 changelog head');
assert(src.includes("apiFetch('/alerts/digest-preview'") && src.includes("apiFetch('/alerts/digest-now'") && src.includes('emailPrefDigest127') && src.includes('notifyBrowser127(title,body') && src.includes('showNotification'),'V127 digest + browser notification wiring');
assert(!src.includes("price alert',{body:text}"),'V127 duplicate direct Notification removed');
assert(html121.includes('id="emailPrefDigest127"') && html121.includes('id="browserNotif127Panel"') && html121.includes('not</b> server Web Push'),'V127 digest + browser panel honest label');
assert(sw124.includes('notificationclick') && sw124.includes('quant-extreme-ai-v134'),'V127 SW notification click + cache');
assert(html121.indexOf('roadver">V127')<html121.indexOf('roadver">V128') && html121.includes('roadver">V135+') && html121.includes('QUANT EXTREME AI V134'),'V127 roadmap order + version');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V127 Arabic still removed');


// ---- V128: final audit — every view, every button ----
assert(changelog95()[6].v==='V128' && changelog95()[6].title.includes('Final audit'),'V128 changelog head');
assert((src.match(/function readV88Form\(\)/g)||[]).length===1 && (src.match(/function readV87Form\(\)/g)||[]).length===1,'V128 duplicate readV88Form removed');
assert(src.includes("document.addEventListener('submit',function(ev){ev.preventDefault()})"),'V128 global submit guard');
assert(src.includes('function initView129()') && src.includes('try{initView129()}') && !src.includes('(function initView(){'),'V128 initView deferred to boot');
assert(src.includes('def.shocks.SOLUSDT') && src.includes('(fallback[s]||[0.01,0.06])'),'V128 top-20 fallbacks');
assert(html121.includes('disabled aria-hidden="true" tabindex="-1" title="Preview only"'),'V128 theme preview disabled');
assert(!html121.includes('across 49 views') && html121.includes('across 60 views'),'V128 stale 49 views fixed');
assert(html121.indexOf('roadver">V127')<html121.indexOf('roadver">V128') && html121.includes('roadver">V135+') && html121.includes('QUANT EXTREME AI V134'),'V128 roadmap order + version');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V128 Arabic still removed');
// ---- V129: dashboard on load, no forced scroll ----
assert(initialView129()==='dashboard','V129 initial view always dashboard');
assert(changelog95()[5].v==='V129' && changelog95()[5].title.includes('Dashboard on load'),'V129 changelog third');
assert(!src.includes("localStorage.getItem('quant_view')") && !src.includes("localStorage.setItem('quant_view'") && src.includes("localStorage.removeItem('quant_view')"),'V129 last-view restore removed');
assert(src.includes("history.scrollRestoration='manual'") && html121.includes("scrollRestoration='manual'"),'V129 scroll restoration manual (head guard + boot)');
assert(src.includes("window.scrollTo({top:0,left:0,behavior:'auto'})") && !src.includes("window.scrollTo({top:0,behavior:'smooth'})"),'V129 instant top, no smooth glide');
assert(css125.includes('html{scroll-behavior:auto}') && css125.includes('.landingCards{display:none}'),'V129 no implicit smooth scroll + compact mobile hero');
assert(html121.indexOf('roadver">V128')<html121.indexOf('roadver">V129'),'V129 roadmap order');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V129 Arabic still removed');

// ---- V130: normal vertical scroll ----
assert(changelog95()[4].v==='V130' && changelog95()[4].title.includes('scroll'),'V130 changelog second');
assert(css125.includes('html{overflow-x:clip}') && !css125.includes('html,body{overflow-x:hidden'),'V130 no html/body overflow-x hidden scroll container');
assert(css125.includes('overscroll-behavior-y:auto') && !css125.includes('overscroll-behavior-y:none'),'V130 overscroll restored');
assert(css125.includes('[hidden]{display:none!important;pointer-events:none!important}') && css125.includes('#sidebar:not(.open){pointer-events:none;visibility:hidden}'),'V130 hidden/closed overlays never intercept touches');
assert(css125.includes('touch-action:pan-x pan-y pinch-zoom') && css125.includes('canvas{touch-action:pan-y pinch-zoom}'),'V130 touch-action allows vertical scroll');
assert(src.includes("open&&window.innerWidth<=860") && src.includes('clear stale scroll lock'),'V130 menu lock only mobile-open + cleared on boot');
assert(initialView129()==='dashboard','V130 dashboard still opens on load');
assert(html121.indexOf('roadver">V129')<html121.indexOf('roadver">V130') && html121.indexOf('roadver">V130')<html121.indexOf('roadver">V131') && html121.includes('roadver">V135+') && html121.includes('QUANT EXTREME AI V134'),'V130/V131 roadmap order + version');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V130 Arabic still removed');

// ---- V131: stronger paper robot (trend filter, pullbacks, risk) ----
assert(changelog95()[3].v==='V131' && changelog95()[3].title.includes('pullback'),'V131 changelog head');
{ // uptrend with pullback: steady rise then small dip toward EMA20
 const up131=(()=>{let p=100;const a=[];for(let i=0;i<220;i++){p*=(i%4===3?0.988:1.008);a.push(p)}return a})();
 const dip131=[...up131]; for(let i=1;i<=6;i++)dip131.push(up131[up131.length-1]*(1-0.004*i));
 const sc131=signalScore131(dip131);
 assert(sc131.trendOk===true,'V131 uptrend passes trend filter');
 assert(sc131.overbought===false,'V131 pullback RSI not overbought');
 // downtrend: never BUY
 const down131=Array.from({length:220},(_,i)=>300*Math.pow(0.996,i));
 const scDown=signalScore131(down131);
 assert(scDown.trendOk===false && scDown.signal!=='BUY BIAS','V131 no buy in downtrend');
 // parabolic top: extended far above EMA20, RSI overbought -> no BUY
 const top131=[...up131]; for(let i=1;i<=10;i++)top131.push(up131[up131.length-1]*Math.pow(1.03,i));
 const scTop=signalScore131(top131);
 assert(scTop.signal!=='BUY BIAS' && (scTop.overbought||scTop.pullbackOk===false),'V131 does not buy the top');
 // Wilder RSI bounds
 assert(rsi(Array.from({length:60},(_,i)=>100+i))===100,'V131 Wilder RSI all gains = 100');
 assert(rsi(Array.from({length:60},(_,i)=>200-i))===0,'V131 Wilder RSI all losses = 0');
}
const set131={amount:100,stopLoss:2,takeProfit:4,maxPositions:2,signalThreshold:35,requirePullback:true,requireConfirmation:true,minRiskReward:1.5,trailingStopEnabled:true,trailingStopPct:1.5,trailingActivatePct:1,atrStopMult:2,maxExposurePct:40};
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:set131,openPositions:0,confirmation:{confirmed:3,score:60,trendOk:false,pullbackOk:true,overbought:false}}).reason.includes('trend filter'),'V131 trend filter blocks downtrend long');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:set131,openPositions:0,confirmation:{confirmed:3,score:60,trendOk:true,pullbackOk:false,overbought:false}}).reason.includes('pullback'),'V131 waits for pullback, no chasing');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:set131,openPositions:0,confirmation:{confirmed:3,score:60,trendOk:true,pullbackOk:true,overbought:true}}).reason.includes('overbought'),'V131 overbought RSI blocks buy');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:set131,openPositions:0,confirmation:{confirmed:3,score:60,trendOk:true,pullbackOk:true,overbought:false}}).action==='BUY','V131 pullback in uptrend buys');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:set131,openPositions:1,confirmation:{confirmed:3,score:60,trendOk:true,pullbackOk:true,overbought:false},exposurePct:55}).reason.includes('exposure'),'V131 max exposure cap blocks');
assert(robotDecision({signal:'HOLD',price:101.2,entry:100,units:1,cash:0,settings:set131,openPositions:1,peakPrice:103}).reason==='trailing stop','V131 trailing stop after armed gain');
assert(robotDecision({signal:'HOLD',price:100.05,entry:100,units:1,cash:0,settings:{...set131,trailingStopEnabled:false},openPositions:1,peakPrice:102.5}).reason==='break-even stop','V131 break-even stop protects gain');
assert(effectiveStops131(set131,1.5).stopLoss===3 && effectiveStops131(set131,1.5).takeProfit>=6,'V131 ATR stops widen with volatility, TP keeps RR');
assert(positionAmount({...set131,sizingMode:'risk',riskPerTradePct:0.2,leverage:1},10000,1)===1000 && positionAmount({...set131,sizingMode:'risk',riskPerTradePct:1,leverage:1},10000,1)===2500,'V131 risk sizing: risk%/stop% margin, capped at 25% of account');
assert(consecutiveLosses131([{side:'SELL',source:'robot',pnl:-5,ts:300},{side:'SELL',source:'robot',pnl:-3,ts:200},{side:'SELL',source:'robot',pnl:10,ts:100}]).streak===2,'V131 consecutive loss streak');
assert(riskGateReason({settings:{maxConsecutiveLosses:2},trades:[{side:'SELL',source:'robot',pnl:-5,ts:Date.now()},{side:'SELL',source:'robot',pnl:-3,ts:Date.now()-1000}],currentValue:10000,peakValue:10000,regime:{tradeable:true},now:Date.now()}).includes('circuit breaker'),'V131 loss circuit breaker gate');
{ const closes131=(()=>{let p=100;const a=[];for(let i=0;i<500;i++){p*=(i%4===3?0.988:1.007);a.push(p)}return a})();
  const val131=backtestValidation131(closes131,set131,10000,{feePct:0.1,slippagePct:0.05,cooldownBars:1});
  assert(['validated out-of-sample','weak','failed validation','insufficient trades'].includes(val131.verdict) && val131.test && val131.train,'V131 out-of-sample validation verdict');
  assert(backtestValidation131(closes131.slice(0,100),set131,10000,{}).verdict==='insufficient data','V131 validation needs enough candles');
}
assert(html121.includes('robotSignalThreshold') && html121.includes('robotRequirePullback') && html121.includes('No wallet connect, no API keys, no real orders'),'V131 robot UI fields + paper-only label');
assert(!/[\u0600-\u06FF]/.test(html121+src+chunk124),'V131 Arabic still removed');


assert(changelog95()[1].v==='V133' && changelog95()[1].title.includes('Punkz HD preview fixed'),'V133 changelog head');
assert(changelog95()[2].v==='V132' && changelog95()[2].title.includes('Punkz HD'),'V132 changelog entry kept');
assert(html121.includes('id="punkzHdPanel132"') && html121.includes('Punkz HD') && html121.includes('1024×1024') && html121.includes('id="punkzHdPreview133"') && html121.includes('punkzgrid133'),'V133 Punkz HD marketplace panel');
assert(!html121.includes('preview-sheet.jpg') && !html121.includes('punkz-hd/'),'V133 no external Punkz image file in HTML');
const punkzIds133=punkzPreviewIds133();
assert(punkzIds133.length===24 && new Set(punkzIds133).size===24 && punkzIds133.every(id=>id>=1&&id<=777) && punkzIds133[0]===399,'V133 preview ids: 24 unique, rarest first');
assert(punkzCatSvg133(399)===punkzCatSvg133(399) && punkzCatSvg133(399)!==punkzCatSvg133(630) && punkzCatSvg133(399).includes('Punkz HD #399') && punkzCatSvg133(399).includes('pg133-399'),'V133 cat SVG deterministic + unique per token');
const punkzHtml133=punkzPreviewHtml133();
assert((punkzHtml133.match(/<svg/g)||[]).length===24 && (punkzHtml133.match(/<figcaption>/g)||[]).length===24 && !punkzHtml133.includes('<img') && !punkzHtml133.includes('http'),'V133 preview: 24 inline SVG cats, no img/external refs');
assert(new Set([...punkzHtml133.matchAll(/pg133-(\d+)/g)].map(m=>m[1])).size===24,'V133 gradient ids unique across preview');
assert(html121.includes('NO REAL MINT NOW') && html121.includes('Shibarium mint is <b>planned only</b>') && html121.includes('Shibarium mint — planned, not live'),'V132 Shibarium planned only, no real mint');
assert(html121.indexOf('roadver">V131')<html121.indexOf('roadver">V132') && html121.indexOf('roadver">V132')<html121.indexOf('roadver">V133<') && html121.indexOf('roadver">V133<')<html121.indexOf('roadver">V134<') && html121.includes('roadver">V135+') && html121.includes('QUANT EXTREME AI V134'),'V133 roadmap order + version');


assert(changelog95()[0].v==='V134' && changelog95()[0].title.includes('Marketplace easy to find'),'V134 changelog head');
assert(html121.indexOf('data-view-target="market"')<html121.indexOf('data-view-target="marketplace"') && html121.indexOf('data-view-target="marketplace"')<html121.indexOf('data-view-target="trade"'),'V134 Marketplace third in sidebar, right under Market Live');
assert((html121.match(/data-view-target="marketplace"/g)||[]).length===1 && html121.includes('navprominent134') && html121.includes('navbadge134') && html121.includes('Punkz HD 🐱'),'V134 sidebar Marketplace prominent with Punkz HD badge, no duplicate');
assert(html121.includes('data-bottom-target="marketplace"') && html121.includes('bottomshop134') && html121.includes('<small>Shop</small>') && html121.includes('id="bottomMore"'),'V134 mobile bottom bar Shop (Marketplace) next to More');
assert(!html121.includes('data-bottom-target="help"') && html121.includes('data-view-target="help"'),'V134 Help moved to full menu, still in sidebar');
assert(html121.includes('landingCta market134') && html121.includes('data-goto95="marketplace">🛒 Marketplace · Punkz HD'),'V134 dashboard hero Marketplace button');
assert(html121.includes('landingCard marketcard134') && html121.includes('not Market Live prices'),'V134 dashboard Marketplace card distinguishes Market Live');
assert(src.includes("{view:'marketplace',icon:'🛒',label:'Shop'}") && src.includes('Shop (🛒 Marketplace'),'V134 bottomNavItems + FAQ updated');
assert(html121.includes('<title>QUANT EXTREME AI V134</title>'),'V134 title');

console.log('\nAll robot + V134 Marketplace-prominent/sidebar-third/mobile-Shop/dashboard-button + V133 Punkz-HD-procedural-preview/no-external-image + V132 Punkz-HD-marketplace-preview/Shibarium-planned-only + V131 stronger-paper-robot/trend-filter/pullback-entries + V130 normal-vertical-scroll + V129 dashboard-on-load/no-forced-scroll + V128 final-audit + V127 daily-digest/browser-notifications + V126 settings-sync/server-backups + V125 accessibility/keyboard/screen-reader + V124 performance/code-split/lazy-load + V123 alerts-management/email-prefs + V122 portfolio-analytics/CSV-export + V121 chart-13-timeframes/crosshair-OHLC/cumulative-order-book + V120 finale-audit/reality-map + V119 mobile/PWA-install/offline-cache + V118 server-backtest/leaderboard wiring + V117 real-data wiring + V116 server-robot wiring + V115 render-gating/save-coalescing/robot-persistence + V111 quantum circuit-simulator/QAOA-optimization/quantum-random/entanglement-visual/qubit-portfolio/quantum-risk + V110 AI-agents swarm-trading/multi-agent-debate/agent-leaderboard/agent-memory/agent-tools/safety-guardrails + V109 blockchain explorer/block-producer/transaction-pool/smart-contracts/token-factory/consensus + V108 exchange central-simulator/matching-engine/market-maker/listing-simulator/IEO-launchpad/QEX-utility + V107 hedge-fund simulator/manager/investor-dashboard/NAV/performance-fees/report + V106 metaverse floor/VR/3D-chart/avatar/office/spatial + V105 signal-market marketplace/strategy-NFT/copy-leaderboard/accuracy/premium-tiers/QEX-credits + V104 deeper-simulation agent-market/order-book/AMM/liquidation-cascade/flash-crash/whale-education + V103 product-polish onboarding/empty-states/skeletons/toasts/confirm/undo + V102 verified-record hash-chain/proof/certificate/audit/tamper/public-profile + V101 research-lab notebook/hypothesis-tester/experiment-tracker/data-quality/seed-manager/report-export + V100 grand-finale celebration/feature-index/final-QA/deployment-guide/maintenance/V101-roadmap + V99 launch-kit checklist/marketing/share-cards/press-kit/onboarding-tour/feedback-sim + V98 trust-center security-audit/privacy/terms/consent/deletion-sim/status + V97 studio TV/presentation/screenshot/embed/API-playground/developer-docs + V96 copilot/smart-search/timeline/favorites/layouts/shortcuts + V95 final-polish audit/bug-hunt/performance/SEO/landing-hero/changelog + V94 global-settings FR/ES/DE-languages/RTL/MAD-EUR-display/timezone/refresh/simulated-cloud-backup + V93 automation-center voice-assistant/daily-AI-report/smart-alerts/automation-rules/webhook-simulator/telegram-simulator + V92 NFT-Lab avatar-generator/fusion/staking-QEX/collection-floor/trait-rarity/mint-calendar + V91 game-center trading-game/prediction-battle/daily-challenges/spin-wheel/treasure-hunt/leaderboard-seasons + V90 AI-auto-rebalancer/tax-loss-harvesting/dividend-tracker/bond-ladder/real-estate-simulator/retirement-planner + V89 simulated-social-sentiment/influencer-tracker/meme-scanner/airdrop-tracker/presale-scanner/rug-detector + V88 AI-news-summarizer/simulated-earnings/macro/central-banks/inflation/yield-curve + V87 backtest walk-forward-visual/strategy-matrix/parameter-heatmap/overfitting-detector/trade-clustering/seasonality + V86 portfolio VaR/CVaR/stress/factor/frontier/Black-Litterman/risk-parity + V85 Greeks/smile/IV/straddle/strangle/iron-condor/delta-hedging + V84 SMC order-blocks/FVG/liquidity/premium-discount + Wyckoff phases/springs + auction POC/value-area/day-type + pairs stat-arb scanner/simulator + mean-reversion scanner + breakout scanner + V83 order-flow imbalance/delta/CVD/divergence/spread-history/slippage/execution-quality + V82 advanced indicators/overlay-selector + V81 bottom-nav/offline/lazy/a11y/print/FAQ + V80 AI-coach daily-review/habits/journal-insights/attribution/BTC-benchmark/export-all + V79 DeFi-sim dashboard/pools/farms/bridge/DEX-swap/NFT-sniper/gas/wallet-connect + V78 quant-ML neural-net/genetic/Monte-Carlo/walk-forward/regime-HMM/Kelly + V77 patterns/S-R/Fibonacci/Elliott-sim/harmonics/candlestick-scanner + V76 charts-pro multi-chart/depth/tape/footprint/profiles + V75 palette/notifications/watchlists/screener/calendar/import-export + V74 academy/glossary/scenario/risk-suite/FX/clocks + V73 copy-profiles/backtest-report/snapshot/performance/goals/compound + V72 forecast/volatility/liquidation/funding/OI/whale-wallets + V71 pro-orders/margin/prediction/launchpad/referral/security + V70 advisor/sentiment/on-chain/competitions/install/themes + V69 rebalance/staking/lending/NFT-market/tournaments/API + V68 grid/DCA/arbitrage/options/futures/tax + V67 chat/builder/social/badges/drawings/multi-account + V66 lab/QEX/NFT + V27 + V28 + V29 AI + V30 journal/risk/mtf/allocation + V31 live-stream + V32 CoinMarketCap + V33 time/session + V34 AI engine helper tests passed.');
