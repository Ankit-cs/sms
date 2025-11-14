'use server';
// IMPORTANT: Do NOT import DB modules at the top level.
// We dynamically import inside each action to avoid pulling 'pg' into client bundles.

export async function fetchImpactData() {
  try {
    const {
      getRecentReports,
      getAllRewards,
      getWasteCollectionTasks,
    } = await import('@/utils/db/actions');
    const reports = await getRecentReports(100);
    const rewards = await getAllRewards();
    const tasks = await getWasteCollectionTasks(100);

    interface Task {
      amount: string;
    }

    interface Reward {
      points: number | null;
    }

    const wasteCollected = tasks.reduce((total: number, task: Task) => {
      const match = task.amount.match(/(\d+(\.\d+)?)/);
      const amount = match ? parseFloat(match[0]) : 0;
      return total + amount;
    }, 0);

    const reportsSubmitted = reports.length;
    const tokensEarned = rewards.reduce((total: number, reward: Reward) => total + (reward.points || 0), 0);
    const co2Offset = wasteCollected * 0.5;

    return {
      wasteCollected: Math.round(wasteCollected * 10) / 10,
      reportsSubmitted,
      tokensEarned,
      co2Offset: Math.round(co2Offset * 10) / 10
    };
  } catch (error) {
    console.error("Error fetching impact data:", error);
    return {
      wasteCollected: 0,
      reportsSubmitted: 0,
      tokensEarned: 0,
      co2Offset: 0
    };
  }
}

export async function fetchUserTotalEarnings(userEmail: string) {
  try {
    const { getUserByEmail, getAvailableRewards } = await import('@/utils/db/actions');
    const user = await getUserByEmail(userEmail);
    if (user) {
      const availableRewards = await getAvailableRewards(user.id);
      return availableRewards;
    }
    return 0;
  } catch (error) {
    console.error("Error fetching total earnings:", error);
    return 0;
  }
}

// Server action wrappers to safely call DB from client components
export async function saGetUserByEmail(email: string) {
  const { getUserByEmail } = await import('@/utils/db/actions');
  return getUserByEmail(email);
}

export async function saGetUnreadNotifications(userId: number) {
  const { getUnreadNotifications } = await import('@/utils/db/actions');
  return getUnreadNotifications(userId);
}

export async function saMarkNotificationAsRead(notificationId: number) {
  const { markNotificationAsRead } = await import('@/utils/db/actions');
  return markNotificationAsRead(notificationId);
}

export async function saGetUserBalance(userId: number) {
  const { getUserBalance } = await import('@/utils/db/actions');
  return getUserBalance(userId);
}

export async function saGetRewardTransactions(userId: number) {
  const { getRewardTransactions } = await import('@/utils/db/actions');
  return getRewardTransactions(userId);
}

export async function saGetAvailableRewards(userId: number) {
  const { getAvailableRewards } = await import('@/utils/db/actions');
  return getAvailableRewards(userId);
}

export async function saRedeemReward(userId: number, rewardId: number) {
  const { redeemReward } = await import('@/utils/db/actions');
  return redeemReward(userId, rewardId);
}

export async function saCreateTransaction(userId: number, type: 'earned_report' | 'earned_collect' | 'redeemed', amount: number, description: string) {
  const { createTransaction } = await import('@/utils/db/actions');
  return createTransaction(userId, type, amount, description);
}

export async function saGetWasteCollectionTasks(limit?: number) {
  const { getWasteCollectionTasks } = await import('@/utils/db/actions');
  return getWasteCollectionTasks(limit ?? 20);
}

export async function saUpdateTaskStatus(reportId: number, newStatus: string, collectorId?: number) {
  const { updateTaskStatus } = await import('@/utils/db/actions');
  return updateTaskStatus(reportId, newStatus, collectorId);
}

export async function saSaveReward(userId: number, amount: number) {
  const { saveReward } = await import('@/utils/db/actions');
  return saveReward(userId, amount);
}

export async function saSaveCollectedWaste(reportId: number, collectorId: number, verificationResult: any) {
  const { saveCollectedWaste } = await import('@/utils/db/actions');
  return saveCollectedWaste(reportId, collectorId, verificationResult);
}

export async function saCreateUser(email: string, name: string) {
  const { createUser } = await import('@/utils/db/actions');
  return createUser(email, name, undefined, undefined);
}

export async function saCreateReport(userId: number, location: string, wasteType: string, amount: string, imageUrl?: string, verificationResult?: any) {
  const { createReport } = await import('@/utils/db/actions');
  return createReport(userId, location, wasteType, amount, imageUrl, undefined, verificationResult);
}

export async function saGetRecentReports(limit?: number) {
  const { getRecentReports } = await import('@/utils/db/actions');
  return getRecentReports(limit ?? 10);
}

export async function saGetAllRewards() {
  const { getAllRewards } = await import('@/utils/db/actions');
  return getAllRewards();
}

// Ensure a Clerk-authenticated user exists in local Postgres
export async function ensureUserInDb(email: string, name: string, clerkId?: string, displayName?: string) {
  const { getUserByEmail, createUser } = await import('@/utils/db/actions');
  const existing = await getUserByEmail(email);
  if (existing) return existing;
  // Pass all fields to createUser
  return createUser(email, name, clerkId, displayName || name);
}
