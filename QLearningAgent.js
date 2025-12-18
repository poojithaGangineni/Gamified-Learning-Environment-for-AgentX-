export class QLearningAgent {
    constructor(actions, alpha = 0.1, gamma = 0.9, epsilon = 0.1) {
        this.qTable = {}; // State-Hash -> Action -> Value
        this.actions = actions; // ['UP', 'DOWN', 'LEFT', 'RIGHT']
        this.alpha = alpha; // Learning Rate
        this.gamma = gamma; // Discount Factor
        this.epsilon = epsilon; // Exploration Rate
        this.episode = 0;
    }

    getQ(state, action) {
        const stateKey = JSON.stringify(state);
        if (!this.qTable[stateKey]) {
            this.qTable[stateKey] = {};
            this.actions.forEach(a => this.qTable[stateKey][a] = 0);
        }
        return this.qTable[stateKey][action] || 0;
    }

    setQ(state, action, value) {
        const stateKey = JSON.stringify(state);
        if (!this.qTable[stateKey]) {
            this.qTable[stateKey] = {};
            this.actions.forEach(a => this.qTable[stateKey][a] = 0);
        }
        this.qTable[stateKey][action] = value;
    }

    chooseAction(state) {
        // Epsilon-Greedy Strategy
        if (Math.random() < this.epsilon) {
            // Explore
            const randomIndex = Math.floor(Math.random() * this.actions.length);
            return this.actions[randomIndex];
        } else {
            // Exploit
            let bestAction = this.actions[0];
            let maxQ = this.getQ(state, bestAction);

            for (let i = 1; i < this.actions.length; i++) {
                const action = this.actions[i];
                const q = this.getQ(state, action);
                if (q > maxQ) {
                    maxQ = q;
                    bestAction = action;
                }
            }
            return bestAction;
        }
    }

    learn(state, action, reward, nextState) {
        const currentQ = this.getQ(state, action);

        // Max Q for next state
        let maxNextQ = -Infinity;
        this.actions.forEach(a => {
            const q = this.getQ(nextState, a);
            if (q > maxNextQ) maxNextQ = q;
        });

        // Bellman Equation
        const newQ = currentQ + this.alpha * (reward + this.gamma * maxNextQ - currentQ);
        this.setQ(state, action, newQ);
    }

    reset() {
        this.qTable = {};
        this.episode = 0;
    }
}
