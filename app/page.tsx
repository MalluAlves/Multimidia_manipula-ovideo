"use client"

import { useEffect, useRef, useState } from "react";
import { FaBackward, FaForward, FaPauseCircle, FaPlayCircle, FaStepBackward, FaStepForward } from "react-icons/fa";
import videos from "./music";

export default function Home() {
  const [playing, isPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoIndex, setVideoIndex] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [velocity, setVelocity] = useState<number>(1);
  const [colorFilter, setColorFilter] = useState<string>("normal");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Força a tag <video> a carregar o novo arquivo local ao trocar de mídia
    video.load();

    if (playing) {
      video.play().catch((err) => console.log("Erro ao reproduzir:", err));
    } else {
      video.pause();
    }

    video.playbackRate = velocity;

    video.onloadedmetadata = () => {
      setDuration(video.duration);
    };

    video.ontimeupdate = () => {
      setCurrentTime(video.currentTime);
    };

    video.onended = () => {
      configVideo(videoIndex + 1);
    };

    return () => {
      video.onloadedmetadata = null;
      video.ontimeupdate = null;
      video.onended = null;
    };
  }, [videoIndex, playing]);

  useEffect(() => {
    configVideo(0);
  }, []);

  const formatTime = (time: number) => {
    const minutes = Math.trunc(time / 60);
    const seconds = Math.trunc(time % 60);
    return ("0" + minutes).slice(-2) + ":" + ("0" + seconds).slice(-2);
  }

  const playPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (playing) {
      video.pause();
    } else {
      video.play().catch((err) => console.log("Erro ao reproduzir:", err));
    }
    isPlaying(!playing);
  }

  const configVolume = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = value;
    setVolume(value);
  }

  const configVideo = (index: number) => {
    let targetIndex = index;
    if (index >= videos.length) {
      targetIndex = 0;
    } else if (index < 0) {
      targetIndex = videos.length - 1;
    }
    setVideoIndex(targetIndex);
    setCurrentTime(0);
  }

  const configVelocity = (number: number) => {
    let newVelocity = number;
    if (newVelocity > 3) {
      newVelocity = 1;
    }
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = newVelocity;
    setVelocity(newVelocity);
  }

  const configCurrentTime = (time: number) => {
    const video = videoRef.current;
    if (!video) return;
    
    let targetTime = time;
    if (targetTime < 0) targetTime = 0;
    if (targetTime > duration) targetTime = duration;

    video.currentTime = targetTime;
    setCurrentTime(targetTime);
  }

  const getFilterStyle = () => {
    switch (colorFilter) {
      case "grayscale": return { filter: "grayscale(100%)" };
      case "red":       return { filter: "sepia(100%) saturate(300%) hue-rotate(-50deg)" };
      case "green":     return { filter: "sepia(100%) saturate(300%) hue-rotate(50deg)" };
      case "blue":      return { filter: "sepia(100%) saturate(300%) hue-rotate(160deg)" };
      default:          return {};
    }
  }

  return (
    <div className="flex bg-slate-800 text-white w-200 mr-auto ml-auto p-6 rounded-xl shadow-2xl gap-6 mt-10">
      <div className="w-1/3 border-r border-slate-700 pr-4">
        <h2 className="font-bold mb-4 text-xl text-indigo-400">Galeria de Vídeos</h2>
        <ul className="space-y-3 max-h-96 overflow-y-auto">
          {
            videos.map((video, index) => {
              const isCurrent = index === videoIndex;
              return (
                <li 
                  key={index} 
                  onClick={() => {
                    configVideo(index);
                    isPlaying(true);
                  }} 
                  className={`cursor-pointer p-3 rounded-lg transition-all duration-200 ${
                    isCurrent 
                      ? "bg-indigo-600 text-white font-bold scale-102 shadow-md" 
                      : "bg-slate-700 text-slate-200 hover:bg-slate-600"
                  }`}
                >
                  <h1 className="text-sm truncate mb-1">{video.nome}</h1>
                  <img src={video.imagem} alt={video.nome} className="w-full h-20 object-cover rounded" />
                </li>
              )
            })
          }
        </ul>
      </div>

      <div className="items-center flex flex-col w-2/3 justify-center">
        
        <div className="w-full bg-black rounded-lg overflow-hidden relative aspect-video shadow-lg">
          <video 
            ref={videoRef} 
            src={videos[videoIndex].url} 
            style={getFilterStyle()}
            className="w-full h-full object-contain transition-all duration-300"
            onClick={playPause}
          />
        </div>

        <div className="mt-4 w-full">
          <p className="text-xs text-slate-400 font-semibold mb-2 text-center">Efeitos de Cor:</p>
          <div className="flex justify-center gap-2 text-xs">
            <button onClick={() => setColorFilter("normal")} className={`px-2 py-1 rounded ${colorFilter === 'normal' ? 'bg-indigo-600' : 'bg-slate-700'}`}>Normal</button>
            <button onClick={() => setColorFilter("grayscale")} className={`px-2 py-1 rounded ${colorFilter === 'grayscale' ? 'bg-indigo-600' : 'bg-slate-700'}`}>Sem Cores</button>
            <button onClick={() => setColorFilter("red")} className={`px-2 py-1 rounded bg-red-700 hover:bg-red-600 ${colorFilter === 'red' ? 'ring-2 ring-white' : ''}`}>Vermelho</button>
            <button onClick={() => setColorFilter("green")} className={`px-2 py-1 rounded bg-green-700 hover:bg-green-600 ${colorFilter === 'green' ? 'ring-2 ring-white' : ''}`}>Verde</button>
            <button onClick={() => setColorFilter("blue")} className={`px-2 py-1 rounded bg-blue-700 hover:bg-blue-600 ${colorFilter === 'blue' ? 'ring-2 ring-white' : ''}`}>Azul</button>
          </div>
        </div>
        
        <button onClick={playPause} className="text-5xl text-indigo-400 hover:text-indigo-300 transition mt-4">
          {playing ? <FaPauseCircle /> : <FaPlayCircle />}
        </button>

        <div className="flex items-center gap-2 mt-2 w-full px-4">
          <span className="text-xs text-slate-400 font-semibold">Vol:</span>
          <input type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            onChange={(e) => configVolume(Number(e.target.value))}
          />
        </div>

        <div className="flex items-center justify-between w-full mt-4 px-2 text-xs font-mono text-slate-300">
          <p>{formatTime(currentTime)}</p>
          <input 
            type="range"
            min={0}
            step={0.1}
            max={duration || 0}
            value={currentTime}
            className="w-full mx-2 h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            onChange={(e) => configCurrentTime(Number(e.target.value))}
          />
          <p>{formatTime(duration)}</p>
        </div>

        <div className="mt-4 flex gap-6 text-2xl text-slate-300">
          <button onClick={() => configCurrentTime(currentTime - 10)} className="hover:text-indigo-400 transition">
            <FaBackward />
          </button>
          <button onClick={() => configCurrentTime(currentTime + 10)} className="hover:text-indigo-400 transition">
             <FaForward />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-6 text-2xl text-slate-300">
          <button onClick={() => configVideo(videoIndex - 1)} className="hover:text-indigo-400 transition">
                <FaStepBackward />
          </button>
          <button onClick={() => configVideo(videoIndex + 1)} className="hover:text-indigo-400 transition">
            <FaStepForward />
          </button>
          <button onClick={() => configVelocity(velocity + 0.5)} className="bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center transition shadow">
            {velocity}x
          </button>
        </div>

        <div className="mt-4 text-center">
          <h1 className="font-bold text-sm text-slate-300">Tocando agora: {videos[videoIndex].nome}</h1>
        </div>

      </div>
    </div>
  );
}