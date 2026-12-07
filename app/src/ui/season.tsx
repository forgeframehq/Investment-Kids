import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { getJson, serverUrl } from '@/lib/market';

import { C, Icon, Row, Txt } from './kit';

interface Season {
  id: string;
  /** True while prices are made up for testing, before licensed history is loaded. */
  sample: boolean;
  session: number;
  sessions: number;
  week: number;
  news: { title: string; text: string; week: number }[];
  ended: boolean;
  reveal?: { title: string; text: string };
}

/**
 * Where the season has got to, and the latest news card. The hidden period is never named here: the server only
 * sends it once the season has ended.
 */
export function SeasonCard() {
  const [season, setSeason] = useState<Season | null>(null);
  useEffect(() => {
    let live = true;
    const load = () => {
      if (!serverUrl()) return;
      getJson(`${serverUrl()}/api/season`).then((j) => { if (live && j?.season) setSeason(j.season); }).catch(() => {});
    };
    load();
    const timer = setInterval(load, 5 * 60_000);
    return () => { live = false; clearInterval(timer); };
  }, []);
  if (!season) return null;
  const news = season.news[0];
  return (
    <View accessibilityLabel="Season" style={{ backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 14, gap: 8 }}>
      <Row gap={8}>
        <Icon name="hourglass-outline" size={18} color={C.accent} />
        <Txt size={15} bold style={{ flex: 1 }}>{season.ended ? 'Season over' : `Season: week ${season.week} of ${season.sessions}`}</Txt>
      </Row>
      {!season.ended && <Txt size={12} color={C.muted}>Each day the market is open plays one week of the season.</Txt>}
      {season.ended && season.reveal
        ? <><Txt size={15} bold>{season.reveal.title}</Txt><Txt size={14} color={C.muted}>{season.reveal.text}</Txt></>
        : news && <><Txt size={14} bold>{news.title}</Txt><Txt size={14} color={C.muted}>{news.text}</Txt></>}
      {season.sample && (
        <View style={{ backgroundColor: C.accentDim, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7 }}>
          <Txt size={13}>Sample season: these prices are made up for testing. They are not real market history yet.</Txt>
        </View>
      )}
    </View>
  );
}
