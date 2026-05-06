import React from "react";
import { View, Text, TextInput, StyleSheet, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

const SearchUsersScreen = () => {
    const [searchQuery, setSearchQuery] = React.useState("");
    const [filteredUsers, setFilteredUsers] = React.useState<any[]>(employeeJson);
    React.useEffect(() => {
        const filtered = employeeJson.filter((user) =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredUsers(searchQuery.length > 0 ? filtered : employeeJson);
    }, [searchQuery]);

    return (
        <ScreenContainer className="bg-background">
            <View style={styles.container}>
                <Text>SearchUsersScreen</Text>
                <TextInput
                    placeholder="Search users"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    style={styles.textInputStyle}
                />
                <FlatList
                    data={filteredUsers}
                    renderItem={({ item }) => <Text style={styles.listItem}>{item.name}</Text>}
                    keyExtractor={(item) => item.id.toString()}
                />
            </View>
        </ScreenContainer>
    );
};

const employeeJson = [
    {
        id: 1,
        name: "John Doe",
        email: "john.doe@example.com",
    },
    {
        id: 2,
        name: "Jane Smith",
        email: "jane.smith@example.com",
    },
    {
        id: 3,
        name: "Bob Johnson",
        email: "bob.johnson@example.com",
    },
    {
        id: 4,
        name: "Alice Brown",
        email: "alice.brown@example.com",
    },
    {
        id: 5,
        name: "Charlie Wilson",
        email: "charlie.wilson@example.com",
    },
    {
        id: 6,
        name: "Diana Miller",
        email: "diana.miller@example.com",
    },
    {
        id: 7,
        name: "Eve Davis",
        email: "eve.davis@example.com",
    },
    {
        id: 8,
        name: "Frank Wilson",
        email: "frank.wilson@example.com",
    },
];

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    textInputStyle: {
        marginTop: 16,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 8,
    },
    listItem: {
        padding: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#ccc",
    },
});

export default SearchUsersScreen;