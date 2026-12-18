import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, Trash2, Volume2, CheckCircle2, AlertCircle } from 'lucide-react';
import { VoiceNoteData } from '../types';
import { playSound } from '../utils/audioEffects';

interface VoiceNoteRecorderProps {
  onSaveVoiceNote: (data: VoiceNoteData | null) => void;
  initialVoiceNote?: VoiceNoteData | null;
}

export const VoiceNoteRecorder: React.FC<VoiceNoteRecorderProps> = ({
  onSaveVoiceNote,
  initialVoiceNote = null,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<VoiceNoteData | null>(initialVoiceNote);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, []);

  const startRecording = async () => {
    playSound('click');
    setPermissionError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setPermissionError('Microphone not supported on this device.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const voiceData: VoiceNoteData = {
          audioUrl,
          durationSeconds: Math.max(1, recordingSeconds),
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setRecordedAudio(voiceData);
        onSaveVoiceNote(voiceData);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 60) {
            stopRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      setPermissionError('Microphone access denied. You can still send text proposals.');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    playSound('ping');
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const togglePlayback = () => {
    if (!recordedAudio) return;

    if (!audioElementRef.current) {
      const audio = new Audio(recordedAudio.audioUrl);
      audioElementRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setPlaybackTime(0);
      };

      audio.ontimeupdate = () => {
        setPlaybackTime(Math.floor(audio.currentTime));
      };
    }

    if (isPlaying) {
      audioElementRef.current.pause();
      setIsPlaying(false);
    } else {
      audioElementRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((e) => console.error(e));
    }
  };

  const deleteVoiceNote = () => {
    playSound('click');
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    setRecordedAudio(null);
    setIsPlaying(false);
    setPlaybackTime(0);
    setRecordingSeconds(0);
    onSaveVoiceNote(null);
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">Voice Note (Optional)</span>
        </div>
        <span className="text-[10px] text-slate-400 font-medium">Max 60s voice message</span>
      </div>

      {permissionError && (
        <div className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{permissionError}</span>
        </div>
      )}

      {!recordedAudio && !isRecording && (
        <button
          type="button"
          onClick={startRecording}
          className="w-full py-2.5 px-3 bg-white hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 rounded-xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs group"
        >
          <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-600 group-hover:bg-rose-500 group-hover:text-white flex items-center justify-center transition-colors">
            <Mic className="w-3.5 h-3.5" />
          </div>
          <span>Tap to Record Quick Voice Pitch</span>
        </button>
      )}

      {isRecording && (
        <div className="flex items-center justify-between bg-rose-50/90 border border-rose-200 rounded-xl p-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-mono font-bold text-rose-700">
              Recording... {formatSeconds(recordingSeconds)}
            </span>
          </div>
          <button
            type="button"
            onClick={stopRecording}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Square className="w-3 h-3 fill-white" />
            <span>Stop</span>
          </button>
        </div>
      )}

      {recordedAudio && !isRecording && (
        <div className="flex items-center justify-between bg-white border border-indigo-200 rounded-xl p-2.5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlayback}
              className="w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <div>
              <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <span>Voice Note</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                {isPlaying ? formatSeconds(playbackTime) : formatSeconds(recordedAudio.durationSeconds)} / {formatSeconds(recordedAudio.durationSeconds)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className={`w-1 rounded-full ${
                    isPlaying && (playbackTime / recordedAudio.durationSeconds) * 12 > i
                      ? 'bg-indigo-600 h-4'
                      : 'bg-slate-200 h-2'
                  } transition-all duration-150`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={deleteVoiceNote}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Delete voice note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
