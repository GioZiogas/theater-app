import React, { useContext, useState, useEffect } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, 
    FlatList, ImageBackground, Dimensions, ScrollView,
    TextInput, ActivityIndicator
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons'; 
import { useNavigation, DrawerActions } from '@react-navigation/native';
import apiClient from '../api/client'; // Εισαγωγή του apiClient για τα αιτήματα αναζήτησης

// Εισαγωγή τοπικών εικόνων για το Carousel
import UnderImg from '../image/free.jpg';
import ShowsImg from '../image/new.jpg';
import KidsImg from '../image/comedy.jpg';
import TragedyImg from '../image/sad.jpg';

const { width } = Dimensions.get('window');

const HomeScreen = () => {
    const { user } = useContext(AuthContext);
    const navigation = useNavigation();

    // --- STATES ΓΙΑ ΤΗ ΜΗΧΑΝΗ ΑΝΑΖΗΤΗΣΗΣ ---
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loadingSearch, setLoadingSearch] = useState(false);

    // Debounce/Trigger αναζήτησης όταν αλλάζει το κείμενο
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setSearchResults([]);
            return;
        }

        const delayDebounceFn = setTimeout(() => {
            performSearch();
        }, 400); // Περιμένει 400ms αφού σταματήσει η πληκτρολόγηση για να κάνει το request

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    // Σύνδεση με το Endpoint Αναζήτησης του Backend
    const performSearch = async () => {
        setLoadingSearch(true);
        try {
            const response = await apiClient.get(`/shows/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchResults(response.data);
        } catch (error) {
            console.error('Search API Error:', error);
        } finally {
            setLoadingSearch(false);
        }
    };

    const carouselItems = [
        { id: '1', title: 'Παραστάσεις και για παιδιά', image: UnderImg, filterType: 'kids', categoryLabel: 'Παιδικές Παραστάσεις' },
        { id: '2', title: 'Νέες παραστάσεις', image: ShowsImg, filterType: 'new', categoryLabel: 'Νέες Παραστάσεις' },
        { id: '3', title: 'Κωμωδίες', image: KidsImg, filterType: 'comedy', categoryLabel: 'Κωμωδίες' },
        { id: '4', title: 'Αρχαίες τραγωδίες', image: TragedyImg, filterType: 'tragedy', categoryLabel: 'Αρχαίες Τραγωδίες' },
    ];

    const renderCarouselItem = ({ item }) => (
        <ImageBackground 
            source={item.image} 
            style={styles.carouselCard} 
            imageStyle={{ borderRadius: 15 }}
        >
            <View style={styles.overlay}>
                <Text style={styles.carouselTitle}>{item.title}</Text>
                <TouchableOpacity
                    style={styles.ticketButton}
                    onPress={() =>
                        navigation.navigate('Shows', {
                            screen: 'ShowsFromCarousel',
                            params: {
                                filterType: item.filterType,
                                categoryLabel: item.categoryLabel,
                            },
                        })
                    }
                >
                    <Text style={styles.ticketButtonText}>Δες εδώ</Text>
                </TouchableOpacity>
            </View>
        </ImageBackground>
    );

    return (
        <View style={styles.container}>
            {/* CUSTOM NAVIGATION BAR */}
            <View style={styles.navBar}>
                <TouchableOpacity onPress={() => navigation.navigate('Home')}>
                    <Text style={styles.navLogo}>Ziogas Theaters</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}> 
                    <Ionicons name="menu" size={32} color="white" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                {/* Μήνυμα καλωσορίσματος */}
                <Text style={styles.welcomeText}>Καλώς ήρθες, {user?.username}!</Text>

                {/* ========================================== */}
                {/* ΕΝΟΤΗΤΑ ΜΗΧΑΝΗΣ ΑΝΑΖΗΤΗΣΗΣ          */}
                {/* ========================================== */}
                <View style={styles.searchSection}>
                    <View style={styles.searchContainer}>
                        <Ionicons name="search-outline" size={20} color="#bbb" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Αναζήτηση παράστασης, κατηγορίας..."
                            placeholderTextColor="#888"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color="#bbb" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Loader Αναζήτησης */}
                    {loadingSearch && (
                        <ActivityIndicator size="small" color="#8B0000" style={{ marginTop: 10 }} />
                    )}

                    {/* Αποτελέσματα Αναζήτησης */}
                    {searchResults.length > 0 && (
                        <View style={styles.resultsContainer}>
                            {searchResults.map((show) => (
                                <TouchableOpacity
                                    key={show.shows_id}
                                    style={styles.resultItem}
                                    onPress={() => {
                                        // Καθαρισμός αναζήτησης πριν την πλοήγηση
                                        setSearchQuery('');
                                        setSearchResults([]);
                                        // Δυναμική πλοήγηση στο Nested Stack 'Shows' -> 'ShowDetails'
                                        navigation.navigate('Shows', {
                                            screen: 'ShowDetails',
                                            params: { showId: show.shows_id }
                                        });
                                    }}
                                >
                                    <View>
                                        <Text style={styles.resultTitle}>{show.title}</Text>
                                        <Text style={styles.resultCategory}>{show.category} • {show.base_price}€</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color="#8B0000" />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Μήνυμα αν δεν βρέθηκε τίποτα */}
                    {searchQuery.trim() !== '' && !loadingSearch && searchResults.length === 0 && (
                        <Text style={styles.noResultsText}>Δεν βρέθηκαν αποτελέσματα</Text>
                    )}
                </View>
                {/* ========================================== */}

                {/* CAROUSEL SECTION */}
                <View style={styles.carouselContainer}>
                    <FlatList
                        data={carouselItems}
                        renderItem={renderCarouselItem}
                        horizontal
                        pagingEnabled 
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => item.id}
                    />
                </View>

                {/* Πρόσθετο Περιεχόμενο */}
                <View style={{ padding: 20 }}>
                    <Text style={{ color: 'white', fontSize: 18, textAlign: 'center' }}>
                        Δείτε τις τελευταίες παραστάσεις μας και κάντε κράτηση στα καλύτερα θέατρα της χώρας.
                    </Text>
                </View>
            </ScrollView>

            {/* FOOTER */}
            <View style={styles.footer}>
                <Text style={styles.footerTitle}>ZIOGAS THEATERS FRANCHISE</Text>
                <Text style={styles.footerText}>© 2026 - Ποιότητα στην Τέχνη</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    navBar: { 
        height: 100, 
        backgroundColor: '#8B0000', 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        paddingHorizontal: 20, 
        paddingTop: 40 
    },
    navLogo: { color: 'white', fontSize: 22, fontWeight: 'bold', letterSpacing: 1 },
    scrollContent: { paddingBottom: 20 },
    welcomeText: { color: 'white', fontSize: 18, textAlign: 'center', marginTop: 20, marginBottom: 10 },
    
    // Search Engine Styles
    searchSection: {
        paddingHorizontal: 20,
        marginBottom: 15,
        zIndex: 10, // Κρατάει τα αποτελέσματα πάνω από το carousel
    },
    searchContainer: {
        backgroundColor: '#1c1c1c',
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 50,
        borderWidth: 1,
        borderColor: '#333'
    },
    searchIcon: { marginRight: 8 },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
    },
    resultsContainer: {
        backgroundColor: '#121212',
        borderRadius: 10,
        marginTop: 5,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: '#222',
    },
    resultItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    resultTitle: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    resultCategory: { color: '#aaa', fontSize: 13, marginTop: 2 },
    noResultsText: { color: '#888', textAlign: 'center', marginTop: 10, fontSize: 14 },

    // Carousel Styles
    carouselContainer: { height: 400, marginTop: 10 },
    carouselCard: { 
        width: width - 40, 
        height: 380, 
        marginHorizontal: 20, 
        justifyContent: 'flex-end',
        overflow: 'hidden'
    },
    overlay: { 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        padding: 20, 
        alignItems: 'center',
        borderBottomLeftRadius: 15,
        borderBottomRightRadius: 15
    },
    carouselTitle: { color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
    ticketButton: { 
        backgroundColor: '#8B0000', 
        paddingVertical: 10, 
        paddingHorizontal: 30, 
        borderRadius: 5,
        borderWidth: 1,
        borderColor: 'white'
    },
    ticketButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },

    // Footer Styles
    footer: { 
        backgroundColor: '#8B0000', 
        padding: 20, 
        alignItems: 'center', 
        justifyContent: 'center' 
    },
    footerTitle: { color: 'white', fontWeight: 'bold', fontSize: 14, marginBottom: 5 },
    footerText: { color: 'white', fontSize: 11, opacity: 0.8 }
});

export default HomeScreen;