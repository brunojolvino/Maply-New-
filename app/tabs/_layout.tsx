import React, { useEffect, useRef, createContext, useContext } from 'react';

import { Tabs } from 'expo-router';

import { StyleSheet, Platform, Animated, Pressable, View } from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';



const ACTIVE_BLUE = '#0066FF';



const TabBarVisibilityContext = createContext({

  translateY: new Animated.Value(0),

  hideTabBar: () => {},

  showTabBar: () => {},

});



export const useTabBar = () => useContext(TabBarVisibilityContext);



const TabItem = ({ isFocused, onPress, icon, label }: any) => {

  const anim = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  useEffect(() => {

    if (isFocused) {

      Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 5, tension: 60 }).start();

    } else {

      Animated.timing(anim, { toValue: 0, duration: 150, useNativeDriver: true }).start();

    }

  }, [isFocused]);



  const circleScale = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  const circleOpacity = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' });

  const iconY = anim.interpolate({ inputRange: [0, 1], outputRange: [-8, 0], extrapolate: 'clamp' });

  const textOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 0], extrapolate: 'clamp' });

  const textY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 15], extrapolate: 'clamp' });



  return (

    <Pressable onPress={onPress} style={styles.tabItem}>

      <View style={styles.buttonInner}>

        <Animated.View style={[styles.circle, { opacity: circleOpacity, transform: [{ scale: circleScale }] }]} />

        <Animated.View style={{ transform: [{ translateY: iconY }] }}>

          <MaterialIcons name={icon} size={24} color={isFocused ? '#FFFFFF' : '#71717A'} />

        </Animated.View>

        <Animated.Text style={[styles.label, { opacity: textOpacity, transform: [{ translateY: textY }] }]} numberOfLines={1}>

          {label}

        </Animated.Text>

      </View>

    </Pressable>

  );

};



const CustomTabBar = ({ state, descriptors, navigation, translateY }: any) => {

  // 1. SOLUÇÃO DEFINITIVA: Forçamos a ordem exata aqui

  const TAB_ORDER = ['index', 'buscar', 'agenda', 'chat', 'perfil'];

 

  // Filtra as rotas para garantir que aparecem exatamente na ordem que queremos

  const visibleRoutes = TAB_ORDER

    .map(tabName => state.routes.find((r: any) => r.name === tabName))

    .filter(Boolean);



  return (

    <Animated.View style={[styles.tabBarContainer, { transform: [{ translateY }] }]}>

      {visibleRoutes.map((route: any) => {

        const { options } = descriptors[route.key];

       

        // Verifica se a rota iterada é a ativa no momento

        const isFocused = state.routes[state.index].key === route.key;



        const onPress = () => {

          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });

          if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);

        };



        let icon = 'explore';

        if (route.name === 'buscar') icon = 'search';

        if (route.name === 'agenda') icon = 'calendar-today';

        if (route.name === 'chat') icon = 'chat-bubble-outline';

        if (route.name === 'perfil') icon = 'person-outline';



        return <TabItem key={route.key} label={options.title || route.name} icon={icon} isFocused={isFocused} onPress={onPress} />;

      })}

    </Animated.View>

  );

};



export default function TabsLayout() {

  const translateY = useRef(new Animated.Value(0)).current;

  const isHidden = useRef(false);



  const hideTabBar = () => {

    if (!isHidden.current) {

      isHidden.current = true;

      Animated.spring(translateY, { toValue: 120, velocity: 8, bounciness: 0, speed: 20, useNativeDriver: true }).start();

    }

  };



  const showTabBar = () => {

    if (isHidden.current) {

      isHidden.current = false;

      Animated.spring(translateY, { toValue: 0, velocity: 8, bounciness: 0, speed: 20, useNativeDriver: true }).start();

    }

  };



  return (

    <TabBarVisibilityContext.Provider value={{ translateY, hideTabBar, showTabBar }}>

      <Tabs tabBar={(props) => <CustomTabBar {...props} translateY={translateY} />} screenOptions={{ headerShown: false }}>

        <Tabs.Screen name="index" options={{ title: 'Explorar' }} />

        <Tabs.Screen name="buscar" options={{ title: 'Buscar' }} />

        <Tabs.Screen name="agenda" options={{ title: 'Agenda' }} />

        <Tabs.Screen name="chat" options={{ title: 'Chat' }} />

        <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />

      </Tabs>

    </TabBarVisibilityContext.Provider>

  );

}



const styles = StyleSheet.create({

  tabBarContainer: {

    position: 'absolute', bottom: Platform.OS === 'ios' ? 24 : 16, left: 16, right: 16, height: 70,

    backgroundColor: '#ffffff', borderRadius: 35, elevation: 10, shadowColor: '#000',

    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 16,

    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, zIndex: 1000,

  },

  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' },

  buttonInner: { width: '100%', height: 50, alignItems: 'center', justifyContent: 'center' },

  circle: { position: 'absolute', width: 46, height: 46, borderRadius: 23, backgroundColor: ACTIVE_BLUE },

  label: { position: 'absolute', bottom: 0, width: '100%', textAlign: 'center', fontSize: 10, color: '#71717A' },

});