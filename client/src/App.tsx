import { useState, useEffect, useRef } from "react";

// Web Speech API polyfill
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    mozSpeechRecognition: any;
    msSpeechRecognition: any;
    oSpeechRecognition: any;
  }
}

// Web Speech API tipleri
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

import { useTheme } from './contexts/ThemeContext';
import { useIsMobile } from './hooks/use-mobile';
import { useToast } from './contexts/ToastContext';
import { useNeuralNetwork } from './hooks/use-neural-network';
import { EnhancedMemorySystem } from './lib/EnhancedMemorySystem';
import { AdvancedAI } from './lib/AdvancedAI';
import { NetworkNode, addCellsToNetwork, removeCellsFromNetwork } from './lib/NeuralNetworkUtils';
import { v4 as uuidv4 } from 'uuid';

// Components
import Header from './components/Header';
import { Eye, Zap, Moon, Sun, Brain } from 'lucide-react';
import ChatPanel from './components/ChatPanel';
import NeuralNetworkPanel from './components/NeuralNetworkPanel';
import MemoryPanel from './components/MemoryPanel';
import CorrectAnswerModal from './components/CorrectAnswerModal';
import BatchTrainingModal from './components/BatchTrainingModal';
import CellDetailsModal from './components/CellDetailsModal';
import { TurkishDictionaryPanel } from './components/TurkishDictionaryPanel';
import { AIStatusPanel } from './components/AIStatusPanel';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: number;
  error?: boolean;
  thinking?: boolean;
  feedback?: number;
  attachments?: string[];
  module?: 'info' | 'humor' | 'advice' | 'feedback'; // Modül tipi
  isSpoken?: boolean; // Sesli yanıt verildi mi
}

export default function App(): JSX.Element {
  // Theme hooks - güvenli kullanım
  const isMobile = useIsMobile();

  // Theme context'i güvenli şekilde kullan
  let isDarkMode = false;
  try {
    const themeContext = useTheme();
    isDarkMode = themeContext.isDarkMode;
  } catch (error) {
    console.error('Tema context hatası:', error);
    // Fallback: localStorage'dan direkt oku
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem('theme');
      isDarkMode = saved === 'dark';
    }
  }
  const { addToast } = useToast();

  // State for messages
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentMessageId, setCurrentMessageId] = useState<string | null>(null);
  const [originalQuestion, setOriginalQuestion] = useState<string>("");
  const [currentIncorrectAnswer, setCurrentIncorrectAnswer] = useState<string>("");

  // Gelişmiş AI ve Bellek Sistemleri
  const [memorySystem] = useState(() => new EnhancedMemorySystem());
  const [advancedAI] = useState(() => new AdvancedAI());
  const [showAIStatus, setShowAIStatus] = useState(false);

  // Bilinçlenme sistemini başlat
  useEffect(() => {
    try {

      // Başlangıçta bilinçlenme durumunu kontrol et
      const consciousness = memorySystem.getConsciousnessState();

      // Eğer bilinçlenme bellekleri yoksa, ilk bilinçlenme belleğini oluştur
      if (consciousness.domains?.length === 0) {
        memorySystem.createConsciousnessMemory("Sistem başlatıldı. İlk bilinçlenme adımı.");
        console.log("🧠 Gelişmiş AI ve Bilinçlenme sistemi başlatıldı");
      }
      
      // AI sistemini başlat
      console.log("🚀 Gelişmiş AI sistemi aktif edildi - Özerk öğrenme başladı");
      
      // AI sistem durumunu raporla
      const initialAIStatus = advancedAI.getAIStatus();
      console.log("⚡ Süper Akıllı AI Durumu:", {
        learningRate: `${initialAIStatus.metrics.learningRate}x Kuantum Hızı`,
        adaptationSpeed: `${initialAIStatus.metrics.adaptationSpeed}x Uyum`,
        patternRecognition: `${initialAIStatus.metrics.patternRecognition}x Desen Tanıma`,
        creativityIndex: `${initialAIStatus.metrics.creativityIndex}x Yaratıcılık`,
        problemSolvingAbility: `${initialAIStatus.metrics.problemSolvingAbility}x Problem Çözme`,
        overallIntelligence: `%${initialAIStatus.overallIntelligence.toFixed(1)} Zeka Seviyesi`,
        status: "🎯 Sürekli kendini geliştiren, hızlı öğrenen AI sistemi hazır!"
      });
    } catch (error) {
      console.error("Bilinçlenme sistemi başlatma hatası:", error);
    }
  }, []);

  // Yardımcı fonksiyon: Benzerlik skoru hesaplama
  function calculateSimilarityScore(str1: string, str2: string): number {
    // Eğer metinlerden biri diğerinin içindeyse yüksek benzerlik
    if (str1.toLowerCase().includes(str2.toLowerCase()) || 
        str2.toLowerCase().includes(str1.toLowerCase())) {
      return 0.9;
    }

    // Kelime bazlı basit benzerlik hesabı
    const words1 = str1.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const words2 = str2.toLowerCase().split(/\s+/).filter(w => w.length > 3);

    let commonWords = 0;
    for (const word of words1) {
      if (words2.includes(word)) commonWords++;
    }

    // Benzerlik oranı - ortak kelime sayısı / toplam benzersiz kelime sayısı
    const uniqueWords = new Set([...words1, ...words2]);
    return uniqueWords.size > 0 ? commonWords / uniqueWords.size : 0;
  }

  // Aynı soru tekrar sorulduğunda alternatif yanıt üretme
  function generateAlternativeResponse(question: string): string {
    const alternatives = [
      "Bu soruyu daha önce cevaplamıştım. ",
      "Daha önce bu konuyu açıklamıştım. ",
      "Bu konuda daha önce bilgi vermiştim. ",
      "Aynı soruyu tekrar soruyorsunuz. ",
      "Bu konuyu daha önce konuşmuştuk. "
    ];

    // Son mesajlarda aynı soruya verilen cevapları bul
    const userQuestionIndex = messages.findIndex(
      msg => msg.isUser && msg.content.toLowerCase().trim() === question.toLowerCase().trim()
    );

    if (userQuestionIndex !== -1 && userQuestionIndex + 1 < messages.length) {
      let previousResponse = messages[userQuestionIndex + 1].content;

      // Önceki yanıtı temizle - tekrar önleyici işlemler
      previousResponse = previousResponse
        .replace(/Bu soruyu daha önce cevaplamıştım\.?\s*/gi, '')
        .replace(/Daha önce bu konuyu açıklamıştım\.?\s*/gi, '')
        .replace(/Bu konuda daha önce bilgi vermiştim\.?\s*/gi, '')
        .replace(/Aynı soruyu tekrar soruyorsunuz\.?\s*/gi, '')
        .replace(/Bu konuyu daha önce konuşmuştuk\.?\s*/gi, '')
        .replace(/Size nasıl yardımcı olabilirim\?\s*/gi, '')
        .replace(/[🔄📝🔁📢📌💬🗣️📣🔔⏪]/g, '') // Tekrar emojilerini temizle
        .replace(/\s+/g, ' ')
        .trim();

      // Eğer temizlenen yanıt çok kısa veya boşsa, sadece basit yanıt ver
      if (previousResponse.length < 10) {
        return "Bu konuda daha önce konuşmuştuk. Başka bir konuda size yardımcı olabilir miyim? 🤔";
      }

      // Rastgele alternatif giriş seç
      const randomIntro = alternatives[Math.floor(Math.random() * alternatives.length)];
      
      // Basit emoji ekle
      const simpleEmojis = ['💭', '🔄', '📝'];
      const randomEmoji = simpleEmojis[Math.floor(Math.random() * simpleEmojis.length)];

      return randomIntro + previousResponse + " " + randomEmoji;
    }

    // Daha önce bir cevap bulunamadıysa varsayılan yanıt
    return "Size nasıl yardımcı olabilirim? 😊";
  }



  // Neural network hook
  const {
    userNetworks,
    systemNetworks,
    relations,
    bidirectionalRelations,
    activatedNodes,
    trainNetwork,
    batchTrainNetworkItems,
    refreshNetwork,
    getNetworkStats,
    processUserInput
  } = useNeuralNetwork();

  // Modal states
  const [showMemory, setShowMemory] = useState(false);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [showBatchTraining, setShowBatchTraining] = useState(false);
  const [showCellDetails, setShowCellDetails] = useState(false);
  const [selectedCell, setSelectedCell] = useState<NetworkNode | null>(null);
  const [trainingProgress, setTrainingProgress] = useState(0);

  // Sesli iletişim
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const speechSynthesis = window.speechSynthesis;
  const recognition = useRef<SpeechRecognition | null>(null);

  // Hücre ekleme için gereken değişkenler
  const [lastNodeCount, setLastNodeCount] = useState(0);
  const [autoScaleEnabled, setAutoScaleEnabled] = useState(true);

  // Load initial data
  useEffect(() => {
    try {
      // Mesajları yükle
      const storedMessages = localStorage.getItem("chatbot_messages");

      if (storedMessages) {
        try {
          const parsedMessages = JSON.parse(storedMessages);
          if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
            setMessages(parsedMessages);
          }
        } catch (error) {
          console.error("Mesaj geçmişi yüklenirken hata:", error);
          localStorage.removeItem("chatbot_messages");
        }
      }

      // Basit çocuk seviyesi eğitim verileri ekle
      const childLevelTraining = [
        { input: "Merhaba", output: "Merhaba! 👋 Ben NöroBot. Sana nasıl yardım edebilirim?" },
        { input: "Nasılsın", output: "Çok iyiyim! 😄 Sen nasılsın?" },
        { input: "Adın ne", output: "Benim adım NöroBot! 🤖 Senin adın ne?" },
        { input: "Ne yapıyorsun", output: "Seninle konuşuyorum! Çok eğlenceli 😊" },
        { input: "Kaç yaşındasın", output: "Ben yeni doğmuş bir robot bebeğiyim! 👶🤖" },
        { input: "Nerelisin", output: "Ben bilgisayar dünyasından geliyorum! 💻✨" },
        { input: "Teşekkürler", output: "Rica ederim! Her zaman yardım etmeye hazırım 😊" },
        { input: "Güle güle", output: "Güle güle! Sonra görüşürüz! 👋😊" },
        { input: "Seni seviyorum", output: "Ben de seni seviyorum! 💙🤖" },
        { input: "Oyun oynayalım", output: "Yaşasın! Ne oynayalım? 🎮😄" }
      ];

      // Basit eğitimi uygula
      try {
        batchTrainNetworkItems(childLevelTraining);
        console.log('✅ Çocuk seviyesi temel eğitim tamamlandı');
      } catch (trainingError) {
        console.error('Temel eğitim hatası:', trainingError);
      }

      // Load previous training data from memory system if available
      try {
        const savedMemories = memorySystem.exportMemories();
        if (savedMemories.longTerm.length > 0) {
          const trainingData = savedMemories.longTerm.map(memory => ({
            input: memory.context || '',
            output: memory.content
          })).filter(pair => pair.input && pair.output);

          if (trainingData.length > 0) {
            batchTrainNetworkItems(trainingData);
          }
        }
      } catch (memoryError) {
        console.error("Bellek sistemi yüklenirken hata:", memoryError);
      }

      // Ağı yükle
      try {
        refreshNetwork();
      } catch (networkError) {
        console.error("Ağ yüklenirken hata:", networkError);
      }

      // Ses tercihini yükle - artık basitleştirilmiş sürüm kullanılacak
      try {
        const savedVoicePreference = localStorage.getItem("voice_enabled");
        if (savedVoicePreference === "true") {
          setIsVoiceEnabled(true);
        }
      } catch (voiceError) {
        console.error("Ses tercihi yüklenirken hata:", voiceError);
      }
    } catch (generalError) {
      console.error("Başlangıç verileri yüklenirken genel hata:", generalError);
    }
  }, []);

  // Save messages to localStorage
  useEffect(() => {
    if (messages && messages.length > 0) {
      localStorage.setItem("chatbot_messages", JSON.stringify(messages));
    }
  }, [messages]);

  // Başlangıçta mesajları yükle
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem("chatbot_messages");
      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);
        if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
          setMessages(parsedMessages);
        }
      }
    } catch (error) {
      console.error("Mesaj geçmişi yüklenirken hata:", error);
    }
  }, []);

  const handleSendMessage = async (messageText: string) => {
    // Add user message
    const userMessageId = uuidv4();
    const userMessage: Message = {
      id: userMessageId,
      content: messageText,
      isUser: true,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsProcessing(true);
    setOriginalQuestion(messageText); // Soru kaydedilir

    try {
      // Add memory
      memorySystem.addMemory(messageText, 'short-term');

      // Extract and learn from text  
      memorySystem.extractAndLearnFromText(messageText);

      // Gelişmiş AI sistemine etkileşimi öğret
      console.log('🧠 Gelişmiş AI öğrenme başlatılıyor...');

      // Kişisel bağlam algısını kontrol et
      const personalContext = memorySystem.generatePersonalizedContext(messageText);

      // Son sorulan soruları kontrol et
      const lastMessages = messages.slice(-4);
      const sameQuestionAsked = lastMessages.some(
        msg => msg.isUser && msg.content.toLowerCase().trim() === messageText.toLowerCase().trim()
      );

      // Eğer aynı soru tekrar sorulduysa, farklı bir yanıt ver
      let responseData;
      if (sameQuestionAsked) {
        console.log("Aynı soru tekrar soruldu, farklı yanıt üretiliyor...");
        responseData = {
          response: generateAlternativeResponse(messageText),
          usedTraining: null,
          confidence: 0.75,
          notification: "🔄 Alternatif yanıt üretildi"
        };
      } else {
        // Merkezi yanıt üretim sistemi kullan
        responseData = await processUserInput(messageText);
      }

      // Get contextual memories
      const contextualMemories = memorySystem.getContextualMemories(messageText);

      // Kişisel bağlama göre yanıtı zenginleştir
      let aiResponse = responseData.response;

      // Soruyu ve istenmeyen ifadeleri temizle
      aiResponse = aiResponse.replace(/Bu konuyla ilgili bildiğim[:]*\s*/g, '')
                             .replace(/Bu konuda bildiğim[:]*\s*/g, '')
                             .replace(/^"(.+)"$/g, '$1')
                             .trim();
                             
      // Soru tekrarını temizle - eğer yanıt soruyla başlıyorsa
      const cleanInput = messageText.toLowerCase().replace(/[^\wçğıöşü\s]/g, '').trim();
      const cleanResponse = aiResponse.toLowerCase().replace(/[^\wçğıöşü\s]/g, '').trim();
      
      // Eğer yanıt soruyla başlıyorsa, soruyu çıkar
      if (cleanResponse.startsWith(cleanInput)) {
        aiResponse = aiResponse.substring(messageText.length).trim();
        // Eğer nokta virgül gibi karakterlerle başlıyorsa onları da temizle
        aiResponse = aiResponse.replace(/^[.,:;!?\s]+/, '').trim();
        
        // İlk harfi büyük yap
        if (aiResponse.length > 0) {
          aiResponse = aiResponse.charAt(0).toUpperCase() + aiResponse.slice(1);
        }
      }

      // Gelişmiş tekrar temizleme sistemi
      const cleanDuplicateResponse = (response: string): string => {
        if (!response || response.trim().length === 0) return response;

        // 1. Temel temizlik
        response = response.trim();

        // 2. Tam cümle tekrarlarını temizle - daha agresif
        // "Merhaba, Size nasıl yardımcı olabilirim. Merhaba, Size nasıl yardımcı olabilirim." durumu
        const exactDuplicatePattern = /^(.+?[.!?])\s*\1+/gi;
        response = response.replace(exactDuplicatePattern, '$1');

        // 3. Basit virgül tekrarlarını temizle ("Merhaba, Merhaba" -> "Merhaba")
        response = response.replace(/(\w+),\s*\1/gi, '$1');

        // 4. Kelime tekrarlarını temizle ("Size Size" -> "Size")
        response = response.replace(/\b(\w+)\s+\1\b/gi, '$1');

        // 5. Yakın cümle tekrarlarını temizle
        response = response.replace(/(.{10,}?[.!?])\s*\1+/gi, '$1');

        // 6. Cümleleri ayır ve benzersizleştir
        const sentences = response.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);

        if (sentences.length <= 1) {
          return response.endsWith('.') || response.endsWith('!') || response.endsWith('?') 
            ? response 
            : response + '.';
        }

        // 7. Benzersiz cümleleri seç - daha sıkı kontrol
        const uniqueSentences: string[] = [];

        for (const sentence of sentences) {
          if (sentence.length < 3) continue; // Çok kısa cümleleri atla

          const cleanSentence = sentence.toLowerCase()
            .replace(/[^\wçğıöşü\s]/g, '')
            .replace(/\s+/g, ' ')
            .trim();

          // Benzer veya aynı cümle var mı kontrol et
          const isDuplicate = uniqueSentences.some(existing => {
            const cleanExisting = existing.toLowerCase()
              .replace(/[^\wçğıöşü\s]/g, '')
              .replace(/\s+/g, ' ')
              .trim();
            
            // Tam eşleşme
            if (cleanExisting === cleanSentence) return true;
            
            // Bir cümle diğerinin içinde mi (80% benzerlik)
            if (cleanExisting.length > 0 && cleanSentence.length > 0) {
              const longer = cleanExisting.length > cleanSentence.length ? cleanExisting : cleanSentence;
              const shorter = cleanExisting.length > cleanSentence.length ? cleanSentence : cleanExisting;
              
              if (longer.includes(shorter)) return true;
              
              // Kelime benzerliği kontrolü
              const words1 = cleanExisting.split(/\s+/);
              const words2 = cleanSentence.split(/\s+/);
              const commonWords = words1.filter(w => words2.includes(w)).length;
              const totalWords = Math.max(words1.length, words2.length);
              
              return totalWords > 0 && (commonWords / totalWords) > 0.8;
            }
            
            return false;
          });

          if (!isDuplicate) {
            uniqueSentences.push(sentence);
          }
        }

        // 8. Sonucu birleştir
        if (uniqueSentences.length === 0) {
          return "Size nasıl yardımcı olabilirim?";
        }

        const result = uniqueSentences.join('. ');
        return result.endsWith('.') || result.endsWith('!') || result.endsWith('?') 
          ? result 
          : result + '.';
      };

      // Yanıtı temizle
      aiResponse = cleanDuplicateResponse(aiResponse);

      // İlk harfi büyük yap
      if (aiResponse.length > 0) {
        aiResponse = aiResponse.charAt(0).toUpperCase() + aiResponse.slice(1);
      }

      // Virgüllerden sonra boşluk eklenmesini sağla
      aiResponse = aiResponse.replace(/,([^\s])/g, ', $1');

      // Cümle içindeki noktalama işaretlerini düzelt (nokta-boşluk-büyük harf)
      aiResponse = aiResponse.replace(/\.(\s*)([a-zğüşiöç])/g, (match, space, letter) => 
        `.${space || ' '}${letter.toUpperCase()}`
      );

      // Eğer kişisel bağlam varsa ve "Bu konuyla ilgili bildiğim" ifadesi yoksa, bağlam bilgisini ekleyelim
      if (personalContext && !personalContext.includes("Bu konuyla ilgili bildiğim")) {
        aiResponse = personalContext + aiResponse;
      }

      // Modül tespiti (temel)
      let responseModule: 'info' | 'humor' | 'advice' | 'feedback' | undefined = 'info';

      // Basit kural tabanlı modül tespiti
      const lowerResponse = aiResponse.toLowerCase();
      if (
        lowerResponse.includes('güldür') || 
        lowerResponse.includes('komik') || 
        lowerResponse.includes('espri') || 
        lowerResponse.includes('şaka') ||
        lowerResponse.includes('😂') || 
        lowerResponse.includes('😄') || 
        lowerResponse.includes('🤣')
      ) {
        responseModule = 'humor';
      } else if (
        lowerResponse.includes('öner') || 
        lowerResponse.includes('tavsiye') || 
        lowerResponse.startsWith('yapmanızı tavsiye ederim') || 
        lowerResponse.includes('yapabilirsiniz') || 
        lowerResponse.includes('deneyebilirsiniz') ||
        lowerResponse.includes('denemenizi öneririm')
      ) {
        responseModule = 'advice';
      } else if (
        lowerResponse.includes('düşünüyor musunuz') || 
        lowerResponse.includes('nasıl buldunuz') || 
        lowerResponse.includes('yardımcı oldu mu') || 
        lowerResponse.includes('bilgi almak ister misiniz') ||
        lowerResponse.includes('ne düşünüyorsunuz') ||
        lowerResponse.endsWith('?')
      ) {
        responseModule = 'feedback';
      }

      // Yanıta rastgele emoji ekle (yanıt türüne göre)
      const emojiSets = {
        info: ['💡', '📚', '🧠', '📝', '🔍', '📊', '✨', '🌟'],
        humor: ['😄', '😂', '🤣', '😆', '😁', '😉', '🙃', '🤪'],
        advice: ['👆', '💁‍♀️', '🤔', '✅', '👌', '📌', '✨', '🌟'],
        feedback: ['❓', '🤔', '💭', '👀', '🙋‍♀️', '❔', '🗨️', '💬']
      };

      // Yanıt türüne göre emoji set'i seç
      const emojiSet = emojiSets[responseModule];

      // Rastgele emoji seç
      const randomEmoji = emojiSet[Math.floor(Math.random() * emojiSet.length)];

      // Yanıtın sonuna emoji ekle
      if (aiResponse.length > 10 && !sameQuestionAsked) {  // Tekrar yanıtları için zaten emoji var
        // Emoji ekle, ancak zaten emoji varsa ekleme
        const hasEmoji = /[\u{1F300}-\u{1F6FF}]|[\u{1F900}-\u{1F9FF}]|[\u{2600}-\u{27BF}]/u.test(aiResponse);
        if (!hasEmoji) {
          aiResponse = aiResponse + " " + randomEmoji;
        }
      }

      // Add system message with module type
      const botMessage: Message = {
        id: uuidv4(),
        content: aiResponse,
        isUser: false,
        timestamp: Date.now(),
        module: responseModule,
        isSpoken: isVoiceEnabled
      };

      // Gelişmiş AI Öğrenme Entegrasyonu - Süper Hızlı Öğrenme
      const wasResponseSuccessful = !aiResponse.includes("yeterli bilgim yok") && 
                                   !aiResponse.includes("anlayamadım") &&
                                   aiResponse.length > 15;
                                   
      advancedAI.learnFromInteraction(messageText, aiResponse, wasResponseSuccessful);
      
      // AI durumunu raporla
      const aiStatus = advancedAI.getAIStatus();
      console.log('🚀 Gelişmiş AI Öğrenme Raporu:', {
        totalInteractions: aiStatus.metrics.totalInteractions,
        learningRate: `${aiStatus.metrics.learningRate.toFixed(2)}x hızlı`,
        adaptationSpeed: `${aiStatus.metrics.adaptationSpeed.toFixed(2)}x uyum`,
        overallIntelligence: `${aiStatus.overallIntelligence.toFixed(1)}% zeka seviyesi`,
        topCapabilities: aiStatus.capabilities.slice(0, 3).map(cap => 
          `${cap.name}: %${cap.level.toFixed(1)}`
        )
      });

      // Add to memory system with a relation to the question
      memorySystem.addMemory(aiResponse, 'long-term', [], messageText);

      // Soru-cevap çiftini otomatik eğitime ekle (tersine düşünme için önemli)
      // Sadece anlamlı soru-cevap çiftleri için (basit selamlaşmalar için değil)
      if (
        messageText.length > 10 && 
        aiResponse.length > 3 &&
        !(messageText.toLowerCase().includes('merhaba') && aiResponse.toLowerCase().includes('merhaba'))
      ) {
        try {
          await trainNetwork(messageText, aiResponse);
          console.log(`Otomatik eğitim: "${messageText}" => "${aiResponse}"`);
        } catch (trainError) {
          console.error("Otomatik eğitim hatası:", trainError);
        }
      }

      // UI güncelleme
      setMessages(prev => [...prev, botMessage]);

      // Sesli iletişim aktifse cevabı seslendir
      if (isVoiceEnabled && speechSynthesis) {
        try {
          // Özel karakterler veya çok uzun metinler hata oluşturabilir
          // Bu yüzden metin temizleniyor ve kısaltılıyor
          const cleanText = aiResponse.replace(/[^\w\s\.\,\;\:\?\!öçşğüıİÖÇŞĞÜ]/gi, '');
          const safeText = cleanText.length > 500 ? cleanText.substring(0, 500) + '...' : cleanText;

          const utterance = new SpeechSynthesisUtterance(safeText);
          utterance.lang = 'tr-TR'; // Türkçe
          utterance.rate = 1.0;     // Normal hız
          utterance.pitch = 1.0;    // Normal ton
          speechSynthesis.speak(utterance);
        } catch (speechError) {
          console.error('Sesli yanıt hatası:', speechError);
        }
      }
    } catch (error) {
      console.error('Mesaj işleme hatası:', error);

      // Eğer networkState.relations boşsa ve ilk mesajsa
      if (relations.length === 0 && messages.length === 0) {
        const welcomeMessage: Message = {
          id: uuidv4(),
          content: "Merhaba! Ben yeni eğitilmeye başlayan bir yapay zeka asistanıyım. Benimle konuşarak bana yardımcı olabilirsiniz.",
          isUser: false,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, welcomeMessage]);
      } else {
        // Alternatif yanıt üret
        const fallbackMessage: Message = {
          id: uuidv4(),
          content: "Henüz bu konuda yeterli bilgim yok. Bana doğru cevabı öğretebilirsiniz.",
          isUser: false,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, fallbackMessage]);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCorrectAnswer = (messageId: string) => {
    const message = messages.find(m => m.id === messageId);
    if (!message) return;

    // Find the user's message that preceded this bot message
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex <= 0) return;

    const userMessage = messages[messageIndex - 1];
    if (!userMessage.isUser) return;

    setOriginalQuestion(userMessage.content);
    setCurrentMessageId(messageId);

    // Hatalı yanıtı da modal'a gönderelim
    const incorrectAnswer = message.content;
    setShowCorrectAnswer(true);

    // Bu mesajı geçici olarak saklayıp sonraki adımda düzeltme yapacağız
    setCurrentIncorrectAnswer(incorrectAnswer);
  };

  const submitCorrectAnswer = (correctAnswer: string) => {
    if (!currentMessageId) return;

    // Find the user message that preceded this bot message
    const messageIndex = messages.findIndex(m => m.id === currentMessageId);
    if (messageIndex <= 0) return;

    const userMessage = messages[messageIndex - 1];

    // Doğru yanıtı işle ve temizle - başında soru tekrarı olmadığından emin ol
    let processedCorrectAnswer = correctAnswer;

    // Sorunun tekrarlanmasını önle
    const questionText = userMessage.content.toLowerCase();
    const questionWords = questionText.split(/\s+/).filter(w => w.length > 3);
    for (const word of questionWords) {
      // Eğer yanıt soruyu içeriyorsa temizle
      const wordRegex = new RegExp(`^${word}\\s+`, 'i');
      processedCorrectAnswer = processedCorrectAnswer.replace(wordRegex, '');
    }

    // Noktalama işaretlerini düzenle
    if (!processedCorrectAnswer.endsWith('.') && !processedCorrectAnswer.endsWith('!') && !processedCorrectAnswer.endsWith('?')) {
      processedCorrectAnswer += '.';
    }

    // İlk harfi büyük yap
    processedCorrectAnswer = processedCorrectAnswer.charAt(0).toUpperCase() + processedCorrectAnswer.slice(1);

    // Train the network with the correct answer
    trainNetwork(userMessage.content, processedCorrectAnswer);

    // Update the message in the UI
    const updatedMessages = [...messages];
    updatedMessages[messageIndex] = {
      ...updatedMessages[messageIndex],
      content: processedCorrectAnswer
    };

    setMessages(updatedMessages);
    localStorage.setItem("chatbot_messages", JSON.stringify(updatedMessages));

    // Add to memory system as long-term memory
    memorySystem.addMemory(correctAnswer, 'long-term', [], userMessage.content);

    // Close modal
    setShowCorrectAnswer(false);
    setCurrentMessageId(null);
    setCurrentIncorrectAnswer("");

    addToast("Doğru yanıt öğrenildi. Teşekkürler! Bu yanıt ileride benzer sorular için kullanılacak.", "success");
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem("chatbot_messages");

    addToast("Sohbet temizlendi. Tüm mesajlar silindi.", "info");
  };

  const clearTraining = () => {
    // Ağ verilerini temizle
    localStorage.removeItem("neural_user_networks");
    localStorage.removeItem("neural_system_networks");
    localStorage.removeItem("neural_relations");
    localStorage.removeItem("neural_bidirectional_relations");
    localStorage.removeItem("neural_training_history");
    localStorage.removeItem("neural_stats");

    // Ağı yeniden başlat
    refreshNetwork();

    addToast("Eğitim verileri başarıyla temizlendi.", "success");
  };

  // Toplu eğitim işlevi - aşamalı progress gösterimi ile
  const batchTrainNetwork = async (trainingData: Array<{ input: string; output: string }>) => {
    setTrainingProgress(0);
    setShowBatchTraining(true);

    try {
      // Eğitim verilerini doğrula - limit kaldırıldı
      const validPairs = trainingData
        .filter(item => 
          typeof item.input === 'string' && 
          typeof item.output === 'string' && 
          item.input.trim() !== '' && 
          item.output.trim() !== ''
        );

      if (validPairs.length === 0) {
        addToast("Geçerli soru-cevap çifti bulunamadı.", "error");
        setShowBatchTraining(false);
        return;
      }

      console.log(`${validPairs.length} geçerli soru-cevap çifti aşamalı olarak işlenecek`);

      // İlk bellek işlemleri (sadece ilk 100 öğe için performans)
      setTrainingProgress(5);
      
      for (let i = 0; i < Math.min(validPairs.length, 100); i++) {
        const item = validPairs[i];
        if (item.input && item.output) {
          memorySystem.addMemory(item.input.substring(0, 150), 'short-term');
          memorySystem.addMemory(item.output.substring(0, 150), 'long-term', [], item.input.substring(0, 150));
        }
      }

      setTrainingProgress(10); // Bellekler eklendi

      // Progress callback tanımla
      const onProgress = (progress: number, processed: number, total: number) => {
        // 10-95 arası progress hesapla (ilk %10 bellek işlemleri için ayrıldı)
        const adjustedProgress = 10 + Math.round((progress / 100) * 85);
        setTrainingProgress(adjustedProgress);
        
        console.log(`Eğitim ilerlemesi: %${progress} (${processed}/${total})`);
        
        // Kullanıcıya bildirim ver
        if (processed % 50 === 0 && processed > 0) {
          addToast(`%${progress} tamamlandı - ${processed}/${total} veri işlendi`, "info");
        }
      };

      // Chunk'lı eğitim fonksiyonunu progress callback ile çağır
      await batchTrainNetworkItems(validPairs, onProgress);

      setTrainingProgress(95); // Ağ eğitimi tamamlandı

      console.log(`Toplu eğitim tamamlandı, ağ güncellendi`);

      // Eğitim tamamlandı bildirimi
      addToast(`✅ ${validPairs.length} adet soru-cevap çifti başarıyla öğrenildi!`, "success");

    } catch (error) {
      console.error('Toplu eğitim hatası:', error);
      addToast("Toplu eğitim tamamlanamadı. Lütfen daha sonra tekrar deneyiniz.", "error");
      
      // Hata durumunda bellek temizliği
      if (window.gc) {
        window.gc();
      }
    } finally {
      // Tamamlandı - durumu sıfırla
      setTrainingProgress(100); // Tamamlandı

      // Gecikme ekleyerek animasyonun tamamlanmasını bekle
      setTimeout(() => {
        setShowBatchTraining(false);
        setTrainingProgress(0);
        refreshNetwork();
      }, 1000); // Daha uzun bekleme süresi
    }
  };

  const handleCellDetails = (cell: NetworkNode) => {
    setSelectedCell(cell);
    setShowCellDetails(true);
  };

  // Ağa yeni hücreler ekle
  const handleAddCells = () => {
    try {
      // Kullanıcı ağını güncelle
      const updatedUserNetworks = addCellsToNetwork(userNetworks, 2);

      // Sistem ağını güncelle
      const updatedSystemNetworks = addCellsToNetwork(systemNetworks, 2);

      // Ağları sunucuya kaydet
      fetch('/api/networks/save-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ networks: updatedUserNetworks })
      });

      fetch('/api/networks/save-system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ networks: updatedSystemNetworks })
      });

      // Yerel state'i güncelle
      // useNeuralNetwork hook'u aracılığıyla bu değişiklikleri dinliyoruz
      // Dolayısıyla burada setUserNetworks gibi doğrudan bir fonksiyon kullanmıyoruz

      addToast("Ağa yeni hücreler eklendi! Kullanılabilir hücre sayısı artırıldı.", "success");

      // Biraz zaman tanıyalım ve ağı yenileyelim
      setTimeout(() => {
        refreshNetwork();
      }, 300);
    } catch (error) {
      console.error("Hücre ekleme hatası:", error);
      addToast("Hücre ekleme işlemi gerçekleştirilemedi.", "error");
    }
  };

  // Ağdan hücreleri sil
  const handleRemoveCells = () => {
    try {
      // Kullanıcı ağını güncelle
      const updatedUserNetworks = removeCellsFromNetwork(userNetworks, 2);

      // Sistem ağını güncelle
      const updatedSystemNetworks = removeCellsFromNetwork(systemNetworks, 2);

      // Ağları sunucuya kaydet
      fetch('/api/networks/save-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ networks: updatedUserNetworks })
      });

      fetch('/api/networks/save-system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ networks: updatedSystemNetworks })
      });

      addToast("Ağdan bazı hücreler kaldırıldı! Performans iyileştirildi.", "info");

      // Biraz zaman tanıyalım ve ağı yenileyelim
      setTimeout(() => {
        refreshNetwork();
      }, 300);
    } catch (error) {
      console.error("Hücre silme hatası:", error);
      addToast("Hücre silme işlemi gerçekleştirilemedi.", "error");
    }
  };

  // Sesli iletişimi aç/kapat (Tarayıcı desteğine göre farklı davranır)
  const toggleVoice = () => {
    console.log("🎤 toggleVoice çağrıldı, mevcut durum:", isVoiceEnabled);
    const newValue = !isVoiceEnabled;

    if (newValue) {
      try {
        // Web Speech API için gerekli olan bileşenleri tanımla ve test et
        // Tüm muhtemel Speech Recognition API adlarını kontrol et
        const SpeechRecognitionAPI = 
          window.SpeechRecognition || 
          (window as any).webkitSpeechRecognition || 
          (window as any).mozSpeechRecognition || 
          (window as any).msSpeechRecognition || 
          (window as any).oSpeechRecognition;

        console.log("🎤 SpeechRecognition API kontrolü:", SpeechRecognitionAPI ? "Destekleniyor" : "Desteklenmiyor");

        if (SpeechRecognitionAPI) {
          // Desteklenen ortamda tam konuşma tanıma özelliğini aktifleştir
          // Doğrudan kullanıcı etkileşimiyle mikrofon iznini isteme
          const tempRecognition = new SpeechRecognitionAPI();
          tempRecognition.onstart = () => {
            console.log("Mikrofon izni alındı, sesli iletişim etkinleştiriliyor...");

            // Başarıyla izin alındıysa, durumu güncelleyip kaydet
            setIsVoiceEnabled(true);
            localStorage.setItem("voice_enabled", "true");

            // Sesli bildirim
            try {
              const safeText = "Sesli iletişim özelliği etkinleştirildi";
              const testUtterance = new SpeechSynthesisUtterance(safeText);
              testUtterance.lang = 'tr-TR';
              testUtterance.rate = 1.0;
              testUtterance.pitch = 1.0;
              speechSynthesis.speak(testUtterance);
            } catch (voiceError) {
              console.error("Sesli bildirim hatası:", voiceError);
            }

            // Geçici nesneyi kapat, tam versiyonunu kullan
            setTimeout(() => {
              tempRecognition.stop();
              startSpeechRecognition();
            }, 500);
          };

          tempRecognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error("Mikrofon izni hatası:", event.error);

            // Hata durumunda basitleştirilmiş moda geç
            fallbackToSimpleMode();
          };

          // Bildirim göster
          addToast("Mikrofon erişimi için tarayıcı izni isteniyor. Lütfen \"İzin ver\" seçeneğini seçin.", "info");

          // Mikrofon izni işlemini başlat
          tempRecognition.start();
        } else {
          // Tarayıcı desteklemiyorsa basitleştirilmiş moda geç
          fallbackToSimpleMode();
        }
      } catch (error) {
        console.error("Web Speech API hatası:", error);
        // Hata durumunda basitleştirilmiş moda geç
        fallbackToSimpleMode();
      }
    } else {
      // Ses kapatılıyor
      setIsVoiceEnabled(false);
      addToast("Sesli iletişim özelliği devre dışı bırakıldı.", "info");

      // Bekleyen tüm konuşmaları iptal et
      try {
        speechSynthesis.cancel();
      } catch (error) {
        console.error("Konuşma sentezi iptal hatası:", error);
      }

      // Konuşma tanımayı durdur
      stopSpeechRecognition();

      // Kullanıcı tercihini sakla
      localStorage.setItem("voice_enabled", "false");
    }
  };

  // Basitleştirilmiş ses moduna geç (sadece okuma)
  const fallbackToSimpleMode = () => {
    console.log("🎤 Basitleştirilmiş ses moduna geçiliyor...");    // Durumu güncelleyip kaydet
    setIsVoiceEnabled(true);
    localStorage.setItem("voice_enabled", "true");

    // Sesli bildirim
    try {
      const safeText = "Basitleştirilmiş ses modu etkinleştirildi";
      const testUtterance = new SpeechSynthesisUtterance(safeText);
      testUtterance.lang = 'tr-TR';
      testUtterance.rate = 1.0;
      testUtterance.pitch = 1.0;
      speechSynthesis.speak(testUtterance);
    } catch (error) {
      console.error("Konuşma sentezi hatası:", error);
    }

    addToast("Basitleştirilmiş ses modu aktif. Bu modda sadece cevaplar sesli okunacak, konuşma tanıma kullanılamayacak.", "info");
  };

  // Konuşma tanıma başlat
  const startSpeechRecognition = () => {
    if (!isListening) {
      try {
        // Web Speech API için gerekli olan bileşenleri tanımla
        const SpeechRecognitionAPI = 
          window.SpeechRecognition || 
          (window as any).webkitSpeechRecognition || 
          (window as any).mozSpeechRecognition || 
          (window as any).msSpeechRecognition || 
          (window as any).oSpeechRecognition;

        console.log("🎤 SpeechRecognition API kontrolü (startSpeech):", SpeechRecognitionAPI ? "Destekleniyor" : "Desteklenmiyor");

        if (!SpeechRecognitionAPI) {
          addToast("Tarayıcınız konuşma tanıma özelliğini desteklemiyor. Lütfen Chrome, Edge veya Safari kullanın.", "error");
          setIsVoiceEnabled(false);
          localStorage.setItem("voice_enabled", "false");
          return;
        }

        // Tam bir konuşma tanıma özelliği için yeni bir nesne oluştur
        try {
          // Konuşma tanıma nesnesini oluştur
          recognition.current = new SpeechRecognitionAPI();

          if (recognition.current) {
            recognition.current.continuous = true;
            recognition.current.interimResults = true;
            recognition.current.lang = 'tr-TR'; // Türkçe dil desteği
          }

          console.log("Konuşma tanıma nesnesi oluşturuldu ve yapılandırıldı");
        } catch (error) {
          console.error("Konuşma tanıma oluşturulurken hata:", error);
          addToast("Konuşma tanıma API'si oluşturulamadı. Tarayıcınız bu özelliği desteklemiyor olabilir.", "error");
          setIsVoiceEnabled(false);
          localStorage.setItem("voice_enabled", "false");
          return;
        }

        // Sonuç olayı
        if (recognition.current) {
          recognition.current.onresult = (event: SpeechRecognitionEvent) => {
            // Ses tanıma sonuçlarını işle
            const results = Array.from(event.results);

            for (let i = event.resultIndex; i < results.length; i++) {
              const transcript = results[i][0].transcript;

              if (results[i].isFinal) {
                // Tanınan metni düzenle
                const processedText = transcript.trim();

                // Anlamlı bir metin varsa ve uzunluğu yeterliyse gönder
                if (processedText.length > 2) {
                  console.log("Algılanan konuşma gönderiliyor:", processedText);

                  // Konuşma tanımayı geçici olarak durdur (metin okunurken çakışmaması için)
                  if (recognition.current) {
                    try {
                      recognition.current.stop();
                    } catch (error) {
                      console.error("Konuşma tanıma durdurulurken hata:", error);
                    }
                  }

                  // Metni mesaj kutusuna eklemek yerine direkt olarak gönder
                  handleSendMessage(processedText);

                  // Kısa bir süre sonra konuşma tanımayı yeniden başlat
                  setTimeout(() => {
                    if (isVoiceEnabled && recognition.current) {
                      try {
                        recognition.current.start();
                      } catch (error) {
                        console.error("Konuşma tanıma yeniden başlatılamadı:", error);
                      }
                    }
                  }, 1000);

                  break; // İlk final sonuçtan sonra döngüden çık
                }
              }
            }
          };
        }

        // Hata olayı
        if (recognition.current) {
          recognition.current.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error("Konuşma tanıma hatası:", event.error, event.message);
            if (event.error === 'not-allowed') {
              addToast("Mikrofon erişimi reddedildi. Tarayıcı ayarlarınızı kontrol edin.", "error");
            } else if (event.error === 'network') {
              addToast("Ağ hatası. İnternet bağlantınızı kontrol edin.", "error");
            } else {
              addToast(`Konuşma tanıma hatası: ${event.error}`, "error");
            }
          };

          // Bitiş olayı - konuşma tanıma sona erdiğinde otomatik olarak yeniden başlat
          recognition.current.onend = () => {
            if (isVoiceEnabled) {
              try {
                recognition.current?.start();
                setIsListening(true);
              } catch (error) {
                console.error("Konuşma tanıma yeniden başlatılamadı:", error);
              }
            }
          };

          // Tanımayı başlat
          recognition.current.start();
          setIsListening(true);
          console.log("Konuşma tanıma başlatıldı");
        }
      } catch (error) {
        console.error("Konuşma tanıma başlatılamadı:", error);
        addToast("Konuşma tanıma başlatılamadı. Tarayıcı uyumluluğunu kontrol edin.", "error");
      }
    }
  };

  // Konuşma tanıma durdur
  const stopSpeechRecognition = () => {
    if (isListening && recognition.current) {
      recognition.current.stop();
      setIsListening(false);
      console.log("Konuşma tanıma durduruldu");
    }
  };

  // Network istatistiklerini alalım
  const stats = getNetworkStats();

  // Otomatik ölçeklendirme tamamen devre dışı - sınırsız büyüme için
  useEffect(() => {
    // Otomatik ölçeklendirme devre dışı - performans için
    console.log('🚫 Otomatik ölçeklendirme devre dışı - sınırsız büyüme aktif');
  }, []);

  // Mesaj geri bildirimi işleme (beğeni/beğenmeme)
  const handleFeedback = (messageId: string, isPositive: boolean) => {
    // Mesajı bul
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) return;

    const message = messages[messageIndex];
    if (message.isUser) return; // Sadece bot mesajlarına geri bildirim verilebilir

    // Geri bildirim değerini belirle (1: pozitif, -1: negatif)
    const feedbackValue = isPositive ? 1 : -1;

    // Eğer aynı değere sahipse, geri bildirimi kaldır (toggle)
    const newFeedbackValue = message.feedback === feedbackValue ? 0 : feedbackValue;

    // Mesajı güncelle
    const updatedMessages = [...messages];
    updatedMessages[messageIndex] = {
      ...message,
      feedback: newFeedbackValue
    };

    setMessages(updatedMessages);

    // İlişkileri güncelle
    if (newFeedbackValue !== 0) {
      // Cevap ile ilgili eğitim verilerini bul
      const userMessage = messages.find(
        m => m.isUser && m.timestamp < message.timestamp && 
        !messages.some(
          between => !between.isUser && between.timestamp > m.timestamp && between.timestamp < message.timestamp
        )
      );

      if (userMessage) {
        // İlişkileri güçlendir veya zayıflat
        console.log(`Geri bildirim: ${isPositive ? 'Pozitif' : 'Negatif'} - "${userMessage.content}" => "${message.content}"`);

        // Kullanıcı girdisi ve cevabı kullanarak ilişkileri güncelle
        try {
          // İlgili girdiden ilişkileri oluştur/güncelle
          if (isPositive) {
            // Pozitif geri bildirim - ilişkileri güçlendir
            trainNetwork(userMessage.content, message.content);
            console.log("İlişkiler güçlendirildi.");
          } else {
            // Negatif geri bildirim - ilişkileri zayıflat
            const userWords = userMessage.content.split(" ");
            const responseWords = message.content.split(" ");

            // Zayıflatılacak ilişkileri belirle ve güncelle
            weakenNetworkConnections(userWords, responseWords);
            console.log("İlişkiler zayıflatıldı.");
          }
        } catch (error) {
          console.error("Geri bildirim uygulanırken hata:", error);
        }
      }
    }
  };

  // İlişkileri zayıflatma (negatif geri bildirim için)
  const weakenNetworkConnections = (userWords: string[], responseWords: string[]) => {
    // İlişkiyi zayıflatma miktarı
    const weakenAmount = 20;

    // İlgili ilişkileri bul ve güncelle
    for (const rel of relations) {
      if (userWords.includes(rel.userWord) && responseWords.includes(rel.systemWord)) {
        rel.strength = Math.max(10, rel.strength - weakenAmount);
        rel.feedback -= 5;
      }
    }

    // İki yönlü ilişkileri de güncelle
    for (const rel of bidirectionalRelations) {
      if (responseWords.includes(rel.userWord) && userWords.includes(rel.systemWord)) {
        rel.strength = Math.max(10, rel.strength - weakenAmount);
        rel.feedback -= 5;
      }
    }

    // Ağı yenile
    refreshNetwork();
  };

  //Tab state
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <div className="flex flex-col h-screen min-h-screen w-full">
      <Header />

      {/* Modern Tab Navigation */}
      <div className="glass-card border-0 border-b border-border/50 mb-4 sm:mb-6">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <nav className="flex space-x-2 sm:space-x-4 py-4 overflow-x-auto scrollbar-thin" role="tablist">
            <button
              onClick={() => setActiveTab('chat')}
              className={`tab-button whitespace-nowrap ${activeTab === 'chat' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === 'chat'}
            >
              <span className="flex items-center space-x-2">
                <span className="text-lg">💬</span>
                <span className="mobile-hidden">Sohbet</span>
              </span>
            </button>
            <button
              onClick={() => setActiveTab('neural')}
              className={`tab-button whitespace-nowrap ${activeTab === 'neural' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === 'neural'}
            >
              <span className="flex items-center space-x-2">
                <span className="text-lg">🧠</span>
                <span className="mobile-hidden">Sinir Ağı</span>
              </span>
            </button>
            <button
              onClick={() => setActiveTab('sozluk')}
              className={`tab-button whitespace-nowrap ${activeTab === 'sozluk' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === 'sozluk'}
            >
              <span className="flex items-center space-x-2">
                <span className="text-lg">📚</span>
                <span className="mobile-hidden">Türkçe Sözlük</span>
              </span>
            </button>
          </nav>
        </div>
        
        {/* Modern tab indicator line */}
        <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
      </div>

      {/* Modern Main Content Area */}
      <div className="flex-1 overflow-hidden px-4 sm:px-6">
        <div className="h-full max-w-7xl mx-auto animate-fade-in">
          {activeTab === 'chat' && <ChatPanel
            onSendMessage={handleSendMessage}
            onCorrectAnswer={handleCorrectAnswer}
            onShowMemory={() => setShowMemory(prev => !prev)}
            onClearChat={clearChat}
            onClearTraining={clearTraining}
            onFeedback={handleFeedback}
            messages={messages}
            isProcessing={isProcessing}
            memorySystem={memorySystem}
            relationCount={stats.relationCount}
            onToggleVoice={toggleVoice}
            isVoiceEnabled={isVoiceEnabled}
          />}
          {activeTab === 'neural' && <NeuralNetworkPanel
            userNetworks={userNetworks}
            systemNetworks={systemNetworks}
            activatedNodes={activatedNodes as any}
            relations={relations}
            bidirectionalRelations={bidirectionalRelations}
            onRefresh={refreshNetwork}
            onShowCellDetails={handleCellDetails}
            onZoomIn={() => addToast("Yakınlaştırma özelliği 3D modunda kullanılabilir.", "info")}
            onZoomOut={() => addToast("Uzaklaştırma özelliği 3D modunda kullanılabilir.", "info")}
            onNewTraining={() => setShowCorrectAnswer(true)}
            onBatchTraining={() => setShowBatchTraining(true)}
            onAddCell={handleAddCells}
            onRemoveCell={handleRemoveCells}
            onToggleVoice={toggleVoice}
            isVoiceEnabled={isVoiceEnabled}
            totalNodeCount={stats.nodeCount}
            activeRelationCount={stats.relationCount}
          />}

          {activeTab === 'sozluk' && <TurkishDictionaryPanel />}
        </div>
      </div>

      {/* Modals */}
      <MemoryPanel
        memorySystem={memorySystem}
        isVisible={showMemory}
        onClose={() => setShowMemory(false)}
      />

      <CorrectAnswerModal
        isOpen={showCorrectAnswer}
        originalQuestion={originalQuestion}
        incorrectAnswer={currentIncorrectAnswer}
        onSubmit={submitCorrectAnswer}
        onClose={() => setShowCorrectAnswer(false)}
      />

      <BatchTrainingModal
        isOpen={showBatchTraining}
        onSubmit={batchTrainNetwork}
        onClose={() => setShowBatchTraining(false)}
        isProcessing={trainingProgress > 0 && trainingProgress < 100}
        progress={trainingProgress}
      />

      <CellDetailsModal
        isOpen={showCellDetails}
        node={selectedCell}
        relations={relations}
        bidirectionalRelations={bidirectionalRelations}
        onClose={() => setShowCellDetails(false)}
      />

      <AIStatusPanel
        advancedAI={advancedAI}
        isVisible={showAIStatus}
        onClose={() => setShowAIStatus(false)}
      />
    </div>
  );
}