import { UserProfile, SkillRequest, ExchangeSession } from '../types';

/**
 * Checks if the given user is the recipient of a skill request (Incoming for this user).
 * Matches primarily by Firebase UID (`user.id`), falling back to rollNumber only when present on both sides.
 */
export function isUserRecipient(request: SkillRequest, user: UserProfile): boolean {
  if (!user || !request) return false;
  const uId = user.id?.trim();
  const uRoll = user.rollNumber?.trim().toLowerCase();

  const toId = request.toStudentId?.trim();
  const toRoll = request.toStudentRollNumber?.trim().toLowerCase();

  if (uId && toId && toId === uId) return true;
  if (uRoll && toRoll && toRoll === uRoll) return true;

  return false;
}

/**
 * Checks if the given user is the sender of a skill request (Outgoing for this user).
 * Matches primarily by Firebase UID (`user.id`), falling back to rollNumber only when present on both sides.
 */
export function isUserSender(request: SkillRequest, user: UserProfile): boolean {
  if (!user || !request) return false;
  const uId = user.id?.trim();
  const uRoll = user.rollNumber?.trim().toLowerCase();

  const fromId = request.fromStudentId?.trim();
  const fromRoll = request.fromStudentRollNumber?.trim().toLowerCase();

  if (uId && fromId && fromId === uId) return true;
  if (uRoll && fromRoll && fromRoll === uRoll) return true;

  return false;
}

/**
 * Checks if the given user participates in this exchange session (as host or partner).
 */
export function isUserInSession(session: ExchangeSession, user: UserProfile): boolean {
  if (!user || !session) return false;
  const uId = user.id?.trim();
  const uRoll = user.rollNumber?.trim().toLowerCase();

  const hostId = session.hostId?.trim();
  const hostRoll = session.hostRollNumber?.trim().toLowerCase();

  const partnerId = session.partnerId?.trim();
  const partnerRoll = session.partnerRollNumber?.trim().toLowerCase();

  const isHost =
    Boolean(uId && hostId && hostId === uId) ||
    Boolean(uRoll && hostRoll && hostRoll === uRoll);

  const isPartner =
    Boolean(uId && partnerId && partnerId === uId) ||
    Boolean(uRoll && partnerRoll && partnerRoll === uRoll);

  return isHost || isPartner;
}

/**
 * Returns session partner and skill perspectives relative to the active user.
 */
export function getSessionPartnerDetails(session: ExchangeSession, user: UserProfile) {
  const uId = user?.id?.trim();
  const uRoll = user?.rollNumber?.trim().toLowerCase();

  const hostId = session.hostId?.trim();
  const hostRoll = session.hostRollNumber?.trim().toLowerCase();

  const isHost =
    Boolean(uId && hostId && hostId === uId) ||
    Boolean(uRoll && hostRoll && hostRoll === uRoll);

  if (isHost) {
    return {
      isHost: true,
      peerId: session.partnerId,
      peerName: session.partnerName,
      peerAvatar: session.partnerAvatar,
      peerCollege: session.partnerCollege,
      peerRollNumber: session.partnerRollNumber,
      myLearningSkill: session.skillLearning,
      myTeachingSkill: session.skillSharing,
    };
  }

  return {
    isHost: false,
    peerId: session.hostId || '',
    peerName: session.hostName || 'Study Partner',
    peerAvatar: session.hostAvatar || '',
    peerCollege: session.hostCollege || '',
    peerRollNumber: session.hostRollNumber || '',
    myLearningSkill: session.skillSharing,
    myTeachingSkill: session.skillLearning,
  };
}
