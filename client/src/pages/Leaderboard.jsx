import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import RegisterCard from '../components/leaderboard/RegisterCard';
import LeaderboardCard from '../components/leaderboard/LeaderboardCard';

import {
    getCustomer,
    registerCustomer,
    saveScore,
    getLeaderboard
} from '../api/gameApi';

export default function Leaderboard() {

    const { state } = useLocation();

    const score = state?.score || 0;
    const highestScore = state?.highestScore || score;

    const [loading, setLoading] = useState(true);
    const [registered, setRegistered] = useState(false);

    const [leaderboard, setLeaderboard] = useState([]);
    const [me, setMe] = useState(null);

    useEffect(() => {

        loadGame();

    }, []);

    async function loadGame() {

        try {

            const customer = await getCustomer();

            if (
                customer.exists &&
                customer.customer?.name &&
                customer.customer?.phone &&
                customer.customer?.birth_day &&
                customer.customer?.birth_month
            ) {

                setRegistered(true);

                await saveScore(score);

                const board = await getLeaderboard();

                setLeaderboard(board.leaderboard);

                setMe({
                    score,
                    highestScore
                });

            }

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    }

    async function handleRegistrationSuccess(formData) {

        try {

            await registerCustomer(formData);

            await saveScore(score);

            const board = await getLeaderboard();

            setLeaderboard(board.leaderboard);

            setMe({
                score,
                highestScore
            });

            setRegistered(true);

        } catch (err) {

            console.error(err);

        }

    }

    if (loading) {

        return (
            <div className="text-white text-center mt-20">
                Loading...
            </div>
        );

    }

    return (

        <>
            {
                !registered ? (

                    <RegisterCard
                        score={score}
                        onSave={handleRegistrationSuccess}
                    />

                ) : (

                    <LeaderboardCard
                        leaderboard={leaderboard}
                        me={me}
                    />

                )
            }
        </>

    );

}